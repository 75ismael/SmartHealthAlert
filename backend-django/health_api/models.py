from django.db import models
from django.contrib.auth.models import AbstractUser


class CustomUser(AbstractUser):
    """
    Modèle Utilisateur unique pour le personnel encadrant (Médecins et Aidants).
    Le Patient n'a pas de compte d'accès (bénéficiaire passif).
    """

    ROLE_CHOICES = (
        ("MEDECIN", "Médecin / Professionnel de santé"),
        ("AIDANT", "Aidant familial / Proche"),
    )
    user_type = models.CharField(max_length=15, choices=ROLE_CHOICES, default="AIDANT")
    phone_user = models.CharField(
        max_length=20, verbose_name="Téléphone de l'encadrant"
    )

    # Surcharge du champ email d'AbstractUser pour la gestion des notifications
    email = models.EmailField(
        unique=True,
        blank=False,
        verbose_name="Adresse mail pour notifications",
        help_text="Utilisée pour l'envoi des alertes critiques et des rapports de santé",
    )

    # Permet d'obliger la saisie de l'email lors de la création via 'createsuperuser' dans le terminal
    REQUIRED_FIELDS = ["email", "user_type", "phone_user"]

    def __str__(self):
        return f"{self.username} ({self.get_user_type_display()}) - {self.email}"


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
    BLOOD_CHOICES = (
        ("A+", "A+"),
        ("A-", "A-"),
        ("B+", "B+"),
        ("B-", "B-"),
        ("AB+", "AB+"),
        ("AB-", "AB-"),
        ("O+", "O+"),
        ("O-", "O-"),
    )
    blood_type = models.CharField(
        max_length=5,
        choices=BLOOD_CHOICES,  # Ajout de la contrainte ici
        blank=True,
        verbose_name="Groupe Sanguin",
    )

    # Association 0,1 vers le Device (Un patient a max un bracelet, un bracelet est lié à un seul patient)
    device = models.OneToOneField(
        Device,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="patient_linked",
    )

    # Association (Superviser) : Plusieurs encadrants peuvent suivre plusieurs patients
    supervisors = models.ManyToManyField(
        CustomUser,
        related_name="patients_supervised",
        verbose_name="Encadrants affectés",
    )

    def __str__(self):
        return f"{self.firstname} {self.lastname}"


class Threshold(models.Model):
    """Configuration des seuils d'alertes personnalisés par le médecin/aidant"""

    patient = models.OneToOneField(
        Patient, on_delete=models.CASCADE, related_name="threshold"
    )
    min_heart_rate = models.IntegerField(default=50, help_text="BPM minimal")
    max_heart_rate = models.IntegerField(default=120, help_text="BPM maximal")
    min_spo2 = models.IntegerField(
        default=92, help_text="Pourcentage SpO2 minimal critique"
    )

    def __str__(self):
        return f"Seuils de {self.patient}"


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
        ("CHUTE", "Chute Détectée (TinyML)"),
        ("SOS", "Bouton Urgence Prescrit"),
        ("TACHYCARDIE", "Seuil Rythme Cardiaque Haut Dépassé"),
        ("BRADYCARDIE", "Seuil Rythme Cardiaque Bas Dépassé"),
        ("HYPOXIE", "Saturation Oxygène Insuffisante"),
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
        CustomUser, on_delete=models.CASCADE, related_name="alerts_received"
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
