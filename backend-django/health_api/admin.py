from django.contrib import admin
from .models import Profile, Device, HealthMetric, Alert, EmergencyContact, ThresholdConfig

@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'phone_number')
    list_filter = ('role',)
    search_fields = ('user__username', 'user__first_name', 'user__last_name', 'phone_number')

@admin.register(Device)
class DeviceAdmin(admin.ModelAdmin):
    list_display = ('device_id', 'patient', 'status', 'last_seen')
    list_filter = ('status',)
    search_fields = ('device_id', 'patient__user__username')

@admin.register(HealthMetric)
class HealthMetricAdmin(admin.ModelAdmin):
    list_display = ('device', 'heart_rate', 'spo2', 'timestamp')
    list_filter = ('device', 'timestamp')
    date_hierarchy = 'timestamp'

@admin.register(Alert)
class AlertAdmin(admin.ModelAdmin):
    list_display = ('alert_type', 'device', 'severity', 'is_resolved', 'created_at')
    list_filter = ('alert_type', 'severity', 'is_resolved')
    search_fields = ('description', 'device__device_id')

@admin.register(EmergencyContact)
class EmergencyContactAdmin(admin.ModelAdmin):
    list_display = ('name', 'patient', 'relationship', 'phone_number')
    search_fields = ('name', 'patient__user__username')

@admin.register(ThresholdConfig)
class ThresholdConfigAdmin(admin.ModelAdmin):
    list_display = ('patient', 'min_heart_rate', 'max_heart_rate', 'min_spo2')
