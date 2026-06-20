import os
import django
import random
from datetime import datetime, timedelta
from django.utils import timezone

# Configuration de l'environnement Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'smarthealth_backend.settings')
django.setup()

from django.contrib.auth import get_user_model
from health_api.models import Device, Patient, Metric, Alert

def run_seed():
    print("🌱 Commencement du peuplement de la base de données...")
    
    # 1. Récupération ou création de l'admin
    User = get_user_model()
    admin_user, created = User.objects.get_or_create(
        email="admin@example.com",
        defaults={
            "username": "admin",
            "phone_user": "0600000000",
            "is_superuser": True,
            "is_staff": True
        }
    )
    if created:
        admin_user.set_password("admin123")
        admin_user.save()
        print("👤 Superutilisateur admin@example.com cree (mot de passe: admin123).")
    else:
        admin_user.set_password("admin123")
        admin_user.save()
        print("👤 Superutilisateur admin@example.com recupere.")

    # Nettoyage des anciennes données pour avoir un jeu de test propre
    Metric.objects.all().delete()
    Alert.objects.all().delete()
    Patient.objects.all().delete()
    Device.objects.all().delete()
    print("🧹 Anciennes donnees nettoyees.")

    # 2. Création des dispositifs (Devices)
    d1 = Device.objects.create(mac_address="30:AE:A4:07:0F:71", status="ONLINE")
    d2 = Device.objects.create(mac_address="30:AE:A4:07:0F:72", status="ONLINE")
    d3 = Device.objects.create(mac_address="30:AE:A4:07:0F:73", status="OFFLINE")
    print("⌚ 3 bracelets connectes crees.")

    # 3. Création des Patients liés à l'admin
    p1 = Patient.objects.create(
        firstname="Jean",
        lastname="Dupont",
        birth="1948-03-15",
        blood_type="A+",
        min_heart_rate=55,
        max_heart_rate=120,
        min_spo2=92.0,
        device=d1
    )
    p1.supervisors.add(admin_user)
    p1.save()

    p2 = Patient.objects.create(
        firstname="Marie",
        lastname="Curie",
        birth="1942-11-07",
        blood_type="O-",
        min_heart_rate=60,
        max_heart_rate=110,
        min_spo2=94.0,
        device=d2
    )
    p2.supervisors.add(admin_user)
    p2.save()

    p3 = Patient.objects.create(
        firstname="Pierre",
        lastname="Martin",
        birth="1953-06-21",
        blood_type="B+",
        min_heart_rate=50,
        max_heart_rate=130,
        min_spo2=91.0,
        device=d3
    )
    p3.supervisors.add(admin_user)
    p3.save()
    print("👥 3 Patients crees et rattaches a l'admin.")

    # 4. Génération des métriques et alertes associées
    now = timezone.now()

    # Patient 1 : Données stables, pas d'alerte
    print("📊 Generation des metriques pour Jean Dupont (stable)...")
    for i in range(15):
        Metric.objects.create(
            device=d1,
            patient=p1,
            heart_rate=random.randint(68, 76),
            spo2=random.randint(96, 99),
            timestamp=now - timedelta(seconds=i * 10)
        )

    # Patient 2 : Hypoxie détectée (SpO2 basse)
    print("📊 Generation des metriques pour Marie Curie (Hypoxie)...")
    for i in range(15):
        spo2_val = random.randint(87, 89) if i < 5 else random.randint(95, 98)
        hr_val = random.randint(95, 105)
        Metric.objects.create(
            device=d2,
            patient=p2,
            heart_rate=hr_val,
            spo2=spo2_val,
            timestamp=now - timedelta(seconds=i * 10)
        )
        if spo2_val < p2.min_spo2:
            Alert.objects.create(
                patient=p2,
                notified_user=admin_user,
                alert_type="HYPOXIE",
                severity="CRITICAL",
                status_alert="LEVEE"
            )

    # Patient 3 : Chute détectée + bouton SOS
    print("📊 Generation des metriques pour Pierre Martin (Chute + SOS)...")
    for i in range(15):
        hr_val = random.randint(70, 80)
        spo2_val = random.randint(94, 98)
        Metric.objects.create(
            device=d3,
            patient=p3,
            heart_rate=hr_val,
            spo2=spo2_val,
            timestamp=now - timedelta(seconds=i * 10)
        )
    
    # Création des alertes spécifiques
    Alert.objects.create(
        patient=p3,
        notified_user=admin_user,
        alert_type="CHUTE",
        severity="CRITICAL",
        status_alert="LEVEE"
    )
    Alert.objects.create(
        patient=p3,
        notified_user=admin_user,
        alert_type="SOS",
        severity="CRITICAL",
        status_alert="EN_COURS"
    )

    print("✅ Base de donnees simulee avec succes !")
    print("Soignant : admin@example.com (Mot de passe: admin123)")
    print("Patients crees : Jean Dupont, Marie Curie, Pierre Martin.")

if __name__ == '__main__':
    run_seed()
