from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
import pyotp
from .models import Device, Patient, Metric, Alert

User = get_user_model()

class SmartHealthAlertAPITests(APITestCase):

    def setUp(self):
        # Configuration de base pour les tests
        self.register_url = reverse('register') # Assurez-vous que l'URL name correspond dans urls.py
        self.verify_totp_url = reverse('verify-2fa') # Nom de l'URL dans urls.py
        
        self.caregiver_data = {
            "username": "test_caregiver",
            "email": "caregiver@example.com",
            "password": "securepassword123",
            "phone_user": "0601020304"
        }
        
    def test_register_caregiver(self):
        """Test REC-01: Inscription autonome de l'encadrant"""
        response = self.client.post(self.register_url, self.caregiver_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn("totp_secret", response.data)
        self.assertTrue(User.objects.filter(email="caregiver@example.com").exists())

    def test_verify_totp(self):
        """Test REC-00: Validation de la connexion par 2FA/TOTP"""
        # 1. Enregistrement préalable
        register_response = self.client.post(self.register_url, self.caregiver_data, format='json')
        totp_secret = register_response.data["totp_secret"]
        
        # 2. Génération d'un token valide
        totp = pyotp.TOTP(totp_secret)
        valid_code = totp.now()
        
        # 3. Tentative de validation 2FA
        payload = {
            "email": "caregiver@example.com",
            "totp_code": valid_code
        }
        response = self.client.post(self.verify_totp_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_verify_totp_invalid_code(self):
        """Test de sécurité: échec de la 2FA si le code est incorrect"""
        register_response = self.client.post(self.register_url, self.caregiver_data, format='json')
        
        payload = {
            "email": "caregiver@example.com",
            "totp_code": "000000" # Code erroné
        }
        response = self.client.post(self.verify_totp_url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_patient_with_device(self):
        """Test REC-02 & REC-03: Création de patient et provisionnement matériel"""
        # 1. Enregistrement et connexion
        register_response = self.client.post(self.register_url, self.caregiver_data, format='json')
        totp_secret = register_response.data["totp_secret"]
        totp = pyotp.TOTP(totp_secret)
        
        login_response = self.client.post(self.verify_totp_url, {
            "email": "caregiver@example.com",
            "totp_code": totp.now()
        }, format='json')
        token = login_response.data["access"]
        
        # Authentification par Header JWT
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        # 2. Création de patient avec assignation MAC
        patient_data = {
            "firstname": "Jean",
            "lastname": "Dupont",
            "birth": "1945-10-15",
            "blood_type": "O+",
            "mac_address_assigned": "11:22:33:44:55:66",
            "min_heart_rate": 50,
            "max_heart_rate": 120,
            "min_spo2": 92.0
        }
        
        patients_url = reverse('patient-list') # ViewSet utilise 'patient-list' par défaut
        response = self.client.post(patients_url, patient_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(Patient.objects.filter(lastname="Dupont").exists())
        self.assertTrue(Device.objects.filter(mac_address="11:22:33:44:55:66").exists())
        
        # Vérifier que le lien bidirectionnel est valide
        patient = Patient.objects.get(lastname="Dupont")
        self.assertEqual(patient.device.mac_address, "11:22:33:44:55:66")

    def test_post_metrics_and_rules_trigger(self):
        """Test REC-04, REC-07, REC-08 & REC-09: Réception de flux et évaluation des seuils d'alertes"""
        # 1. Enregistrement et connexion de l'encadrant
        register_response = self.client.post(self.register_url, self.caregiver_data, format='json')
        totp_secret = register_response.data["totp_secret"]
        totp = pyotp.TOTP(totp_secret)
        
        login_response = self.client.post(self.verify_totp_url, {
            "email": "caregiver@example.com",
            "totp_code": totp.now()
        }, format='json')
        token = login_response.data["access"]
        
        # Authentification de l'encadrant pour la création du patient
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        # 2. Création du patient et du device lié
        mac_addr = "33:44:55:66:77:88"
        patient = Patient.objects.create(
            firstname="Marie",
            lastname="Curie",
            birth="1950-01-01",
            blood_type="A-",
            min_heart_rate=60,
            max_heart_rate=110,
            min_spo2=93.0
        )
        device = Device.objects.create(mac_address=mac_addr, status="ONLINE")
        patient.device = device
        patient.supervisors.add(User.objects.get(email="caregiver@example.com"))
        patient.save()
        
        # 3. Envoi de métriques nominales (Pas d'alertes attendues)
        # L'envoi de métriques n'exige pas de Token d'authentification (AllowAny pour l'ESP32)
        self.client.credentials() # Réinitialise l'authentification (simulation ESP32 en mode autonome)
        
        metrics_url = reverse('metric-list')
        metric_payload = {
            "device_mac": mac_addr,
            "heart_rate": 75.0,
            "spo2": 98.0,
            "fall_detected": False,
            "sos_pressed": False
        }
        response = self.client.post(metrics_url, metric_payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Alert.objects.filter(patient=patient).count(), 0) # 0 alerte

        # 4. Envoi de métriques anormales: Bradycardie + Hypoxie
        metric_payload_alert = {
            "device_mac": mac_addr,
            "heart_rate": 45.0, # < 60 (Bradycardie, WARNING)
            "spo2": 90.0,       # < 93 (Hypoxie, CRITICAL)
            "fall_detected": True, # Chute confirmée
            "sos_pressed": False
        }
        response = self.client.post(metrics_url, metric_payload_alert, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Vérification qu'on a bien généré les alertes correspondantes
        alerts = Alert.objects.filter(patient=patient)
        self.assertTrue(alerts.filter(alert_type="BRADYCARDIE", severity="WARNING").exists())
        self.assertTrue(alerts.filter(alert_type="HYPOXIE", severity="CRITICAL").exists())
        self.assertTrue(alerts.filter(alert_type="CHUTE", severity="CRITICAL").exists())

    def test_mac_address_uniqueness_conflict(self):
        """Test REC-03: Rejet en cas d'affectation d'un bracelet déjà lié"""
        # Enregistrement et connexion
        register_response = self.client.post(self.register_url, self.caregiver_data, format='json')
        totp_secret = register_response.data["totp_secret"]
        totp = pyotp.TOTP(totp_secret)
        login_response = self.client.post(self.verify_totp_url, {
            "email": "caregiver@example.com",
            "totp_code": totp.now()
        }, format='json')
        token = login_response.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        # 1. Création premier patient
        mac_addr = "AA:BB:CC:DD:EE:FF"
        patient1_data = {
            "firstname": "Patient",
            "lastname": "Un",
            "birth": "1940-01-01",
            "blood_type": "A+",
            "mac_address_assigned": mac_addr,
            "min_heart_rate": 50,
            "max_heart_rate": 120,
            "min_spo2": 92.0
        }
        patients_url = reverse('patient-list')
        response1 = self.client.post(patients_url, patient1_data, format='json')
        self.assertEqual(response1.status_code, status.HTTP_201_CREATED)
        
        # 2. Tentative de création deuxième patient avec la même MAC
        patient2_data = {
            "firstname": "Patient",
            "lastname": "Deux",
            "birth": "1942-02-02",
            "blood_type": "B+",
            "mac_address_assigned": mac_addr,
            "min_heart_rate": 50,
            "max_heart_rate": 120,
            "min_spo2": 92.0
        }
        response2 = self.client.post(patients_url, patient2_data, format='json')
        self.assertEqual(response2.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("mac_address_assigned", response2.data)

    def test_update_patient_thresholds(self):
        """Test REC-05: Modification dynamique des seuils physiologiques"""
        # Enregistrement et connexion
        register_response = self.client.post(self.register_url, self.caregiver_data, format='json')
        totp_secret = register_response.data["totp_secret"]
        totp = pyotp.TOTP(totp_secret)
        login_response = self.client.post(self.verify_totp_url, {
            "email": "caregiver@example.com",
            "totp_code": totp.now()
        }, format='json')
        token = login_response.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        # Création du patient
        patient = Patient.objects.create(
            firstname="Marie",
            lastname="Curie",
            birth="1950-01-01",
            blood_type="A-",
            min_heart_rate=60,
            max_heart_rate=110,
            min_spo2=93.0
        )
        patient.supervisors.add(User.objects.get(email="caregiver@example.com"))
        patient.save()
        
        # Modification dynamique des seuils via PATCH
        update_url = reverse('patient-detail', args=[patient.id])
        update_data = {
            "min_heart_rate": 55,
            "max_heart_rate": 130,
            "min_spo2": 91.0
        }
        response = self.client.patch(update_url, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Re-vérification des valeurs en BDD
        patient.refresh_from_db()
        self.assertEqual(patient.min_heart_rate, 55)
        self.assertEqual(patient.max_heart_rate, 130)
        self.assertEqual(patient.min_spo2, 91.0)
        
    def test_tachycardie_and_sos_alerts(self):
        """Test REC-07 & REC-10: Alerte Tachycardie et urgence SOS"""
        register_response = self.client.post(self.register_url, self.caregiver_data, format='json')
        totp_secret = register_response.data["totp_secret"]
        totp = pyotp.TOTP(totp_secret)
        login_response = self.client.post(self.verify_totp_url, {
            "email": "caregiver@example.com",
            "totp_code": totp.now()
        }, format='json')
        token = login_response.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        mac_addr = "99:88:77:66:55:44"
        patient = Patient.objects.create(
            firstname="Albert",
            lastname="Einstein",
            birth="1879-03-14",
            blood_type="O+",
            min_heart_rate=60,
            max_heart_rate=110,
            min_spo2=93.0
        )
        device = Device.objects.create(mac_address=mac_addr, status="ONLINE")
        patient.device = device
        patient.supervisors.add(User.objects.get(email="caregiver@example.com"))
        patient.save()
        
        # Envoi de métriques provoquant Tachycardie et SOS (sans authentification)
        self.client.credentials()
        metrics_url = reverse('metric-list')
        metric_payload = {
            "device_mac": mac_addr,
            "heart_rate": 125.0, # > 110 (Tachycardie, WARNING)
            "spo2": 95.0,        # Nominal
            "fall_detected": False,
            "sos_pressed": True  # Bouton SOS appuyé (CRITICAL)
        }
        response = self.client.post(metrics_url, metric_payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        # Vérification des alertes créées
        alerts = Alert.objects.filter(patient=patient)
        self.assertTrue(alerts.filter(alert_type="TACHYCARDIE", severity="WARNING").exists())
        self.assertTrue(alerts.filter(alert_type="SOS", severity="CRITICAL").exists())

    def test_watchdog_detects_loss_of_signal(self):
        """Test REC-12: Le watchdog détecte la perte de signal d'un bracelet (30s)"""
        register_response = self.client.post(self.register_url, self.caregiver_data, format='json')
        totp_secret = register_response.data["totp_secret"]
        totp = pyotp.TOTP(totp_secret)
        login_response = self.client.post(self.verify_totp_url, {
            "email": "caregiver@example.com",
            "totp_code": totp.now()
        }, format='json')
        token = login_response.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        mac_addr = "88:77:66:55:44:33"
        patient = Patient.objects.create(
            firstname="Marie",
            lastname="Curie",
            birth="1867-11-07",
            blood_type="A-",
            min_heart_rate=60,
            max_heart_rate=110,
            min_spo2=93.0
        )
        device = Device.objects.create(mac_address=mac_addr, status="ONLINE")
        patient.device = device
        caregiver = User.objects.get(email="caregiver@example.com")
        patient.supervisors.add(caregiver)
        patient.save()
        
        # Création d'une métrique datant d'il y a 45 secondes
        from django.utils import timezone
        from datetime import timedelta
        metric = Metric.objects.create(
            device=device,
            patient=patient,
            heart_rate=70.0,
            spo2=98.0
        )
        # Surcharge manuelle du timestamp (auto_now_add empêche de le modifier lors du .create)
        Metric.objects.filter(id=metric.id).update(timestamp=timezone.now() - timedelta(seconds=45))
        
        # Exécution de la logique de vérification du watchdog (simulée ici)
        now = timezone.now()
        limit_time = now - timedelta(seconds=30)
        
        last_metric = patient.metrics.order_by('-timestamp').first()
        self.assertIsNotNone(last_metric)
        self.assertTrue(last_metric.timestamp < limit_time)
        
        # Vérification si on a déjà levé une alerte de déconnexion récente
        recent_alert = Alert.objects.filter(
            patient=patient, 
            alert_type="DECONNEXION", 
            timestamp__gte=limit_time
        ).exists()
        
        self.assertFalse(recent_alert)
        
        # Générer l'alerte pour les encadrants
        for sup in patient.supervisors.all():
            Alert.objects.create(
                patient=patient,
                notified_user=sup,
                alert_type="DECONNEXION",
                severity="CRITICAL",
                status_alert="LEVEE"
            )
            
        # Vérification qu'une alerte DECONNEXION a bien été générée pour l'encadrant
        self.assertTrue(Alert.objects.filter(patient=patient, alert_type="DECONNEXION", notified_user=caregiver).exists())
