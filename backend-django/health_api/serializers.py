from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Device, Patient, Metric, Alert
from .notifications import send_push_notification
import pyotp

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """Serializer pour l'authentification et le profil des Médecins / Aidants"""

    class Meta:
        model = User
        fields = ["id", "username", "email", "user_type", "phone_user"]
        read_only_fields = ["id"]


class RegisterSerializer(serializers.ModelSerializer):
    """REC-01 : Serializer pour l'inscription autonome d'un Encadrant"""
    password = serializers.CharField(write_only=True, required=True, min_length=8)

    class Meta:
        model = User
        fields = ["username", "email", "password", "phone_user"]

    def create(self, validated_data):
        # Génération d'un secret TOTP pour la 2FA (REC-00)
        totp_secret = pyotp.random_base32()
        
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            phone_user=validated_data.get('phone_user', ''),
            totp_secret=totp_secret,
        )
        return user


class VerifyTOTPSerializer(serializers.Serializer):
    """REC-00 : Serializer pour vérifier le code TOTP"""
    email = serializers.EmailField(required=True)
    totp_code = serializers.CharField(required=True, max_length=6)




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
    supervisors = UserSerializer(many=True, read_only=True)
    device = DeviceSerializer(read_only=True)

    # Champ d'écriture personnalisé pour injecter l'adresse MAC et les seuils à la création
    mac_address_assigned = serializers.CharField(write_only=True, required=False)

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
            "min_heart_rate",
            "max_heart_rate",
            "min_spo2",
            "mac_address_assigned",
        ]
        read_only_fields = ["id", "device", "supervisors"]

    def create(self, validated_data):
        """Surcharge de la création pour lier le matériel et configurer les seuils"""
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

        return patient


class MetricSerializer(serializers.ModelSerializer):
    """Serializer pour la réception continue des flux de l'ESP32"""

    device_mac = serializers.CharField(write_only=True)
    fall_detected = serializers.BooleanField(write_only=True, required=False, default=False)
    sos_pressed = serializers.BooleanField(write_only=True, required=False, default=False)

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
            "fall_detected",
            "sos_pressed",
        ]
        read_only_fields = ["id", "device", "patient", "timestamp"]

    def create(self, validated_data):
        """Retrouve le matériel et le patient via la MAC Address transmise par le bracelet"""
        mac = validated_data.pop("device_mac")
        fall_detected = validated_data.pop("fall_detected", False)
        sos_pressed = validated_data.pop("sos_pressed", False)

        try:
            device_obj = Device.objects.get(mac_address=mac)
            patient_obj = getattr(device_obj, "patient_linked", None)
        except Device.DoesNotExist:
            raise serializers.ValidationError(
                {"device_mac": "Matériel inconnu par le système."}
            )

        if not patient_obj:
            raise serializers.ValidationError(
                {"device_mac": "Ce bracelet n'est rattaché à aucun patient."}
            )

        # Création de la métrique
        metric = Metric.objects.create(
            device=device_obj, patient=patient_obj, **validated_data
        )

        # ====== MOTEUR DE RÈGLES ET D'ALERTES ======
        alerts_to_create = []

        # 1. Alertes d'urgence manuelle ou physique (Priorité Haute)
        if fall_detected:
            alerts_to_create.append({"type": "CHUTE", "severity": "CRITICAL"})
        if sos_pressed:
            alerts_to_create.append({"type": "SOS", "severity": "CRITICAL"})

        # 2. Alertes Physiologiques
        hr = metric.heart_rate
        spo2 = metric.spo2

        if hr > patient_obj.max_heart_rate:
            alerts_to_create.append({"type": "TACHYCARDIE", "severity": "WARNING"})
        elif hr < patient_obj.min_heart_rate:
            alerts_to_create.append({"type": "BRADYCARDIE", "severity": "WARNING"})

        if spo2 < patient_obj.min_spo2:
            alerts_to_create.append({"type": "HYPOXIE", "severity": "CRITICAL"})

        # Génération des alertes pour chaque superviseur rattaché
        if alerts_to_create:
            supervisors = patient_obj.supervisors.all()
            for sup in supervisors:
                for alert_data in alerts_to_create:
                    Alert.objects.create(
                        patient=patient_obj,
                        notified_user=sup,
                        alert_type=alert_data["type"],
                        severity=alert_data["severity"],
                        status_alert="LEVEE"
                    )
                    
                    # Envoi de la notification Push
                    if sup.fcm_token:
                        send_push_notification(
                            fcm_token=sup.fcm_token,
                            title=f"Alerte {alert_data['severity']} - {patient_obj.firstname} {patient_obj.lastname}",
                            body=f"Type: {alert_data['type']}. Veuillez vérifier l'état du patient immédiatement.",
                            data={"patient_id": str(patient_obj.id), "alert_type": alert_data["type"]}
                        )

        return metric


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
