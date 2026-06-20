from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import MinValueValidator, MaxValueValidator


class User(AbstractUser):
    """
    Modèle Utilisateur personnalisé.
    Pas de champ 'password' (géré par Django) ni 'user_type' car il n'y a qu'un rôle.
    """

    # id : automatique gerer par django
    phone_user = models.CharField(
        max_length=20,
        verbose_name="Téléphone de l'encadrant"
    )

    totp_secret = models.CharField(
        max_length=32,
        blank=True,
        null=True,
        verbose_name="Secret TOTP (2FA)"
    )

    email = models.EmailField(
        unique=True,
        blank=False,
        verbose_name="Adresse mail",
    )

    fcm_token = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        verbose_name="Token Firebase (FCM)"
    )

    # l'email devient l'identifiant de connexion :
    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username", "phone_user"] # 'email' est ajouté automatiquement

    def __str__(self):
        return f"{self.username} - {self.email}"




class Device(models.Model):
    """Représente le bracelet connecté physique (ESP32)"""

    STATUS_CHOICES = (
        ("ONLINE", "En ligne"),
        ("OFFLINE", "Hors ligne"),
    )
    mac_address = models.CharField(
        max_length=17, unique=True, help_text="Adresse MAC unique de l'ESP32"
    )
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="OFFLINE")

    def __str__(self):
        return f"Bracelet [{self.mac_address}] - {self.status}"



class Patient(models.Model):
    """Profil du patient vulnérable géré de manière passive"""

    firstname = models.CharField(max_length=100, verbose_name="Prénom")
    lastname = models.CharField(max_length=100, verbose_name="Nom")
    birth = models.DateField(verbose_name="Date de naissance")

    BLOOD_CHOICES = [
        ("A+", "A+"), ("A-", "A-"), ("B+", "B+"), ("B-", "B-"),
        ("AB+", "AB+"), ("AB-", "AB-"), ("O+", "O+"), ("O-", "O-"),
    ]
    blood_type = models.CharField(
        max_length=5,
        choices=BLOOD_CHOICES,
        blank=True,
        verbose_name="Groupe Sanguin",
    )

    # Seuils critiques directement sur le patient
    min_heart_rate = models.IntegerField(
        default=50,
        verbose_name="Fréquence cardiaque minimale (BPM)",
        validators=[MinValueValidator(30), MaxValueValidator(200)]
    )
    max_heart_rate = models.IntegerField(
        default=120,
        verbose_name="Fréquence cardiaque maximale (BPM)",
        validators=[MinValueValidator(30), MaxValueValidator(220)]
    )
    min_spo2 = models.FloatField(
        default=92.0,
        verbose_name="Taux d'oxygène (SpO2) minimal (%)",
        validators=[MinValueValidator(0), MaxValueValidator(100)]
    )

    device = models.OneToOneField(
        'Device',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="patient_linked",
        verbose_name="Bracelet associé"
    )

    # Association (Superviser)
    supervisors = models.ManyToManyField(
        'User',
        related_name="patients_supervised",
        verbose_name="Encadrants affectés",
    )

    def __str__(self):
        return f"{self.firstname} {self.lastname}"



class Metric(models.Model):
    """Mesures physiologiques brutes poussées de manière continue par l'ESP32"""

    device = models.ForeignKey(Device, on_delete=models.CASCADE, related_name="metrics")
    patient = models.ForeignKey(
        Patient, on_delete=models.CASCADE, related_name="metrics"
    )
    heart_rate = models.FloatField(verbose_name="Rythme cardiaque (BPM)")
    spo2 = models.FloatField(verbose_name="Saturation Oxygène (SpO2)")
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-timestamp"]

    def __str__(self):
        return f"Métrique {self.patient} - {self.timestamp}"


class Alert(models.Model):
    """Journal des alertes générées par le backend et routées vers les encadrants"""

    ALERT_TYPES = (
        ("CHUTE", "Chute Détectée (Seuil physique / IA en perspective)"),
        ("SOS", "Bouton Urgence Prescrit"),
        ("TACHYCARDIE", "Seuil Rythme Cardiaque Haut Dépassé"),
        ("BRADYCARDIE", "Seuil Rythme Cardiaque Bas Dépassé"),
        ("HYPOXIE", "Saturation Oxygène Insuffisante"),
        ("DECONNEXION", "Perte de signal ESP32"),
    )
    SEVERITY_CHOICES = (
        ("INFO", "Information"),
        ("WARNING", "Avertissement"),
        ("CRITICAL", "Urgence Critique"),
    )
    STATUS_CHOICES = (
        ("LEVEE", "Alerte Émise / Non vue"),
        ("EN_COURS", "Prise en charge validée"),
        ("RESOLUE", "Incident Clôturé"),
    )

    patient = models.ForeignKey(
        Patient, on_delete=models.CASCADE, related_name="alerts"
    )
    # Link vers l'encadrant ciblé / qui a traité l'alerte
    notified_user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="alerts_received"
    )

    alert_type = models.CharField(max_length=20, choices=ALERT_TYPES)
    severity = models.CharField(
        max_length=15, choices=SEVERITY_CHOICES, default="WARNING"
    )
    status_alert = models.CharField(
        max_length=15, choices=STATUS_CHOICES, default="LEVEE"
    )
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"[{self.severity}] {self.alert_type} - Patient: {self.patient.lastname}"

