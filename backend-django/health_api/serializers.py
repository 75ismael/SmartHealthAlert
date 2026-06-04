from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Device, Patient, Threshold, Metric, Alert

User = get_user_model()


class CustomUserSerializer(serializers.ModelSerializer):
    """Serializer pour l'authentification et le profil des Médecins / Aidants"""

    class Meta:
        model = User
        fields = ["id", "username", "email", "user_type", "phone_user"]
        read_only_fields = ["id"]


class ThresholdSerializer(serializers.ModelSerializer):
    """Serializer pour la configuration des seuils d'alertes d'un patient"""

    class Meta:
        model = Threshold
        fields = ["min_heart_rate", "max_heart_rate", "min_spo2"]


class DeviceSerializer(serializers.ModelSerializer):
    """Serializer pour le provisionnement matériel (Bracelet ESP32)"""

    class Meta:
        model = Device
        fields = ["id", "mac_address", "status"]


class PatientSerializer(serializers.ModelSerializer):
    """
    Serializer central pour la gestion des patients.
    Gère la création déléguée et la configuration simultanée des seuils.
    """

    # Lecture des détails imbriqués
    threshold = ThresholdSerializer(read_only=True)
    supervisors = CustomUserSerializer(many=True, read_only=True)

    # Champ d'écriture personnalisé pour injecter l'adresse MAC et les seuils à la création
    mac_address_assigned = serializers.CharField(write_only=True, required=False)
    threshold_config = ThresholdSerializer(write_only=True)

    class Meta:
        model = Patient
        fields = [
            "id",
            "firstname",
            "lastname",
            "birth",
            "blood_type",
            "device",
            "supervisors",
            "threshold",
            "mac_address_assigned",
            "threshold_config",
        ]
        read_only_fields = ["id", "device", "supervisors"]

    def create(self, validated_data):
        """Surcharge de la création pour lier le matériel et configurer les seuils"""
        threshold_data = validated_data.pop("threshold_config")
        mac_address = validated_data.pop("mac_address_assigned", None)

        # 1. Gestion et vérification du bracelet si l'adresse MAC est fournie
        device_obj = None
        if mac_address:
            # Récupère le device existant ou le crée à la volée (provisionnement automatique)
            device_obj, created = Device.objects.get_or_create(
                mac_address=mac_address, defaults={"status": "OFFLINE"}
            )
            # Vérification de sécurité : le bracelet est-il déjà pris par un autre patient ?
            if (
                hasattr(device_obj, "patient_linked")
                and device_obj.patient_linked is not None
            ):
                raise serializers.ValidationError(
                    {
                        "mac_address_assigned": "Ce bracelet connecté est déjà attribué à un autre patient."
                    }
                )

        # 2. Création du Patient passif
        patient = Patient.objects.create(device=device_obj, **validated_data)

        # 3. Création automatique de son entité Threshold (Seuils de sécurité)
        Threshold.objects.create(patient=patient, **threshold_data)

        return patient


class MetricSerializer(serializers.ModelSerializer):
    """Serializer pour la réception continue des flux de l'ESP32"""

    device_mac = serializers.CharField(write_only=True)

    class Meta:
        model = Metric
        fields = [
            "id",
            "device",
            "patient",
            "heart_rate",
            "spo2",
            "timestamp",
            "device_mac",
        ]
        read_only_fields = ["id", "device", "patient", "timestamp"]

    def create(self, validated_data):
        """Retrouve le matériel et le patient via la MAC Address transmise par le bracelet"""
        mac = validated_data.pop("device_mac")
        try:
            device_obj = Device.objects.get(mac_address=mac)
            patient_obj = device_obj.patient_linked
        except Device.DoesNotExist:
            raise serializers.ValidationError(
                {"device_mac": "Matériel inconnu par le système."}
            )

        if not patient_obj:
            raise serializers.ValidationError(
                {"device_mac": "Ce bracelet n'est rattaché à aucun patient."}
            )

        return Metric.objects.create(
            device=device_obj, patient=patient_obj, **validated_data
        )


class AlertSerializer(serializers.ModelSerializer):
    """Serializer pour l'historique et la notification des alertes"""

    patient_name = serializers.SerializerMethodField()

    class Meta:
        model = Alert
        fields = [
            "id",
            "patient",
            "patient_name",
            "notified_user",
            "alert_type",
            "severity",
            "status_alert",
            "timestamp",
        ]
        read_only_fields = ["id", "timestamp", "patient_name"]

    def get_patient_name(self, obj):
        return f"{obj.patient.firstname} {obj.patient.lastname}"
