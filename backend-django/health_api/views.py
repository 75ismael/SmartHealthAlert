from rest_framework import viewsets, permissions
from .models import Profile, Device, HealthMetric, Alert, EmergencyContact, ThresholdConfig
from .serializers import (
    ProfileSerializer, DeviceSerializer, HealthMetricSerializer, 
    AlertSerializer, EmergencyContactSerializer, ThresholdConfigSerializer
)

class ProfileViewSet(viewsets.ModelViewSet):
    queryset = Profile.objects.all()
    serializer_class = ProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Profile.objects.filter(user=self.request.user)

class DeviceViewSet(viewsets.ModelViewSet):
    queryset = Device.objects.all()
    serializer_class = DeviceSerializer
    permission_classes = [permissions.IsAuthenticated]

class HealthMetricViewSet(viewsets.ModelViewSet):
    queryset = HealthMetric.objects.all()
    serializer_class = HealthMetricSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Filter metrics for devices owned by the patient
        return HealthMetric.objects.filter(device__patient__user=self.request.user)

class AlertViewSet(viewsets.ModelViewSet):
    queryset = Alert.objects.all()
    serializer_class = AlertSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Alert.objects.filter(device__patient__user=self.request.user)

class EmergencyContactViewSet(viewsets.ModelViewSet):
    queryset = EmergencyContact.objects.all()
    serializer_class = EmergencyContactSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return EmergencyContact.objects.filter(patient__user=self.request.user)

class ThresholdConfigViewSet(viewsets.ModelViewSet):
    queryset = ThresholdConfig.objects.all()
    serializer_class = ThresholdConfigSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return ThresholdConfig.objects.filter(patient__user=self.request.user)
