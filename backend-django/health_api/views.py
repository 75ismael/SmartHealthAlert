from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from .models import Device, Patient, Threshold, Metric, Alert
from .serializers import (
    CustomUserSerializer,
    DeviceSerializer,
    PatientSerializer,
    ThresholdSerializer,
    MetricSerializer,
    AlertSerializer,
)


class DeviceViewSet(viewsets.ModelViewSet):
    """
    Gestion du parc de bracelets ESP32.
    Seul le personnel authentifié peut voir ou modifier les terminaux.
    """

    queryset = Device.objects.all()
    serializer_class = DeviceSerializer
    permission_classes = [permissions.IsAuthenticated]


class PatientViewSet(viewsets.ModelViewSet):
    """
    Gestion des patients (bénéficiaires passifs).
    Un encadrant (médecin/aidant) ne voit que les patients qu'il supervise.
    """

    serializer_class = PatientSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Filtre les patients pour n'afficher que ceux liés à l'utilisateur connecté
        return Patient.objects.filter(supervisors=self.request.user)

    def perform_create(self, serializer):
        # Associe automatiquement l'utilisateur connecté comme l'un des superviseurs du patient
        patient = serializer.save()
        patient.supervisors.add(self.request.user)


class ThresholdViewSet(viewsets.ModelViewSet):
    """
    Réglage des constantes et seuils d'alertes par patient.
    """

    serializer_class = ThresholdSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # L'encadrant ne voit que les configurations des seuils de ses propres patients
        return Threshold.objects.filter(patient__supervisors=self.request.user)


class MetricViewSet(viewsets.ModelViewSet):
    """
    Flux de données de santé (Fréquence cardiaque, SpO2).
    L'ESP32 doit pouvoir poster sans être connecté à un compte utilisateur.
    """

    serializer_class = MetricSerializer

    def get_permissions(self):
        """
        L'action POST (create) est ouverte à tous (AllowAny) pour que l'ESP32 envoie ses relevés.
        La consultation (GET) requiert une authentification.
        """
        if self.action == "create":
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        # Un utilisateur connecté ne voit que les constantes de ses patients suivis
        return Metric.objects.filter(patient__supervisors=self.request.user)


class AlertViewSet(viewsets.ModelViewSet):
    """
    Historique et suivi des alertes critiques déclenchées.
    """

    serializer_class = AlertSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # L'encadrant ne reçoit et ne voit que les alertes concernant ses patients
        return Alert.objects.filter(patient__supervisors=self.request.user)
