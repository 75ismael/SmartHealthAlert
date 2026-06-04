from django.contrib import admin
from django.contrib.auth import get_user_model
from django.contrib.auth.admin import UserAdmin
from django.contrib.admin.exceptions import NotRegistered
from .models import Device, Patient, Threshold, Metric, Alert

User = get_user_model()


# 1. Gestion des Médecins et Aidants
class CustomUserAdmin(UserAdmin):
    """Gestion des Médecins et Aidants dans le panel d'administration"""

    list_display = ("username", "email", "user_type", "phone_user", "is_staff")
    list_filter = ("user_type", "is_staff", "is_superuser", "is_active")
    fieldsets = UserAdmin.fieldsets + (
        ("Informations Encadrant", {"fields": ("user_type", "phone_user")}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ("Informations Encadrant", {"fields": ("user_type", "phone_user", "email")}),
    )
    search_fields = ("username", "email", "phone_user")
    ordering = ("username",)


try:
    admin.site.unregister(User)
except NotRegistered:
    pass

admin.site.register(User, CustomUserAdmin)


# 2. Inline pour les seuils directement dans la fiche du Patient
class ThresholdInline(admin.StackedInline):
    model = Threshold
    can_delete = False
    verbose_name = "Seuils d'Alerte du Patient"
    fields = ("min_heart_rate", "max_heart_rate", "min_spo2")


@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "firstname",
        "lastname",
        "birth",
        "blood_type",
        "get_device_mac",
    )
    search_fields = ("firstname", "lastname", "device__mac_address")
    list_filter = ("blood_type",)
    inlines = [ThresholdInline]
    list_select_related = ("device",)

    @admin.display(description="Adresse MAC Bracelet")
    def get_device_mac(self, obj):
        return obj.device.mac_address if obj.device else "Aucun bracelet lié"


# 3. Gestion des Bracelets ESP32
@admin.register(Device)
class DeviceAdmin(admin.ModelAdmin):
    list_filter = ("status",)
    search_fields = ("mac_address",)


# 4. Historique des données physiologiques envoyées par l'ESP32
@admin.register(Metric)
class MetricAdmin(admin.ModelAdmin):
    list_display = ("id", "patient", "heart_rate", "spo2", "timestamp")
    list_filter = ("patient", "timestamp")
    search_fields = ("patient__firstname", "patient__lastname", "device__mac_address")
    readonly_fields = ("timestamp",)


# 5. Gestion des Alertes de Santé (Chutes, Anomalies BPM)
@admin.register(Alert)
class AlertAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "patient",
        "alert_type",
        "severity",
        "status_alert",
        "timestamp",
    )
    list_filter = ("alert_type", "severity", "status_alert", "timestamp")
    search_fields = ("patient__firstname", "patient__lastname")
    readonly_fields = ("timestamp",)


# 6. Gestion indépendante des Seuils (Optionnelle car déjà en Inline dans Patient)
@admin.register(Threshold)
class ThresholdAdmin(admin.ModelAdmin):
    list_display = ("patient", "min_heart_rate", "max_heart_rate", "min_spo2")
    search_fields = ("patient__firstname", "patient__lastname")
