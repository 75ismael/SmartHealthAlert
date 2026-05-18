from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone

class Profile(models.Model):
    ROLE_CHOICES = (
        ('PATIENT', 'Patient'),
        ('CAREGIVER', 'Proche / Médecin'),
    )
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='PATIENT')
    phone_number = models.CharField(max_length=15, blank=True)
    
    # Patient-specific info
    date_of_birth = models.DateField(null=True, blank=True)
    blood_type = models.CharField(max_length=5, blank=True)
    medical_history = models.TextField(blank=True)

    def __str__(self):
        return f"{self.user.username} ({self.role})"

class Device(models.Model):
    STATUS_CHOICES = (
        ('ONLINE', 'En ligne'),
        ('OFFLINE', 'Hors ligne'),
        ('MAINTENANCE', 'Maintenance'),
    )
    device_id = models.CharField(max_length=100, unique=True, help_text="MAC Address or Unique ID of the ESP32")
    patient = models.ForeignKey(Profile, on_delete=models.SET_NULL, null=True, blank=True, limit_choices_to={'role': 'PATIENT'}, related_name='devices')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='OFFLINE')
    last_seen = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Device {self.device_id} - {self.status}"

class HealthMetric(models.Model):
    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name='metrics')
    heart_rate = models.FloatField(help_text="BPM")
    spo2 = models.FloatField(help_text="Oxygen Saturation %")
    timestamp = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.heart_rate} BPM / {self.spo2}% SpO2 at {self.timestamp}"

class Alert(models.Model):
    TYPE_CHOICES = (
        ('FALL', 'Chute Détectée'),
        ('HIGH_HR', 'Rythme Cardiaque Élevé'),
        ('LOW_HR', 'Rythme Cardiaque Faible'),
        ('LOW_SPO2', 'SpO2 Faible'),
    )
    SEVERITY_CHOICES = (
        ('INFO', 'Information'),
        ('WARNING', 'Avertissement'),
        ('CRITICAL', 'Critique'),
    )
    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name='alerts')
    alert_type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    severity = models.CharField(max_length=10, choices=SEVERITY_CHOICES, default='CRITICAL')
    description = models.TextField()
    is_resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.alert_type} - {self.severity} ({'Resolved' if self.is_resolved else 'Pending'})"

class EmergencyContact(models.Model):
    patient = models.ForeignKey(Profile, on_delete=models.CASCADE, limit_choices_to={'role': 'PATIENT'}, related_name='emergency_contacts')
    name = models.CharField(max_length=100)
    phone_number = models.CharField(max_length=15)
    relationship = models.CharField(max_length=50, help_text="Ex: Enfant, Conjoint, Médecin")

    def __str__(self):
        return f"{self.name} ({self.relationship}) for {self.patient.user.get_full_name()}"

class ThresholdConfig(models.Model):
    patient = models.OneToOneField(Profile, on_delete=models.CASCADE, limit_choices_to={'role': 'PATIENT'}, related_name='thresholds')
    min_heart_rate = models.IntegerField(default=50)
    max_heart_rate = models.IntegerField(default=120)
    min_spo2 = models.IntegerField(default=90)
    fall_sensitivity = models.FloatField(default=1.0, help_text="Sensitivity multiplier for fall detection")

    def __str__(self):
        return f"Thresholds for {self.patient.user.username}"
