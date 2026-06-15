from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from health_api.models import Patient, Alert
import time

class Command(BaseCommand):
    help = "REC-12 : Watchdog pour vérifier la perte de signal des dispositifs (30s)"

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS("Démarrage du Watchdog de surveillance des ESP32..."))
        
        try:
            while True:
                now = timezone.now()
                limit_time = now - timedelta(seconds=30)
                
                # Chercher tous les patients liés à un device
                patients = Patient.objects.exclude(device__isnull=True)
                
                for patient in patients:
                    # Trouver la dernière métrique
                    last_metric = patient.metrics.order_by('-timestamp').first()
                    
                    if last_metric and last_metric.timestamp < limit_time:
                        # Vérifier si on a déjà levé une alerte de déconnexion récente (pour éviter le spam)
                        recent_alert = Alert.objects.filter(
                            patient=patient, 
                            alert_type="DECONNEXION", 
                            timestamp__gte=limit_time
                        ).exists()
                        
                        if not recent_alert:
                            self.stdout.write(self.style.WARNING(f"[{now}] Perte de signal détectée pour {patient.firstname} {patient.lastname} !"))
                            
                            # Générer l'alerte pour les encadrants
                            for sup in patient.supervisors.all():
                                Alert.objects.create(
                                    patient=patient,
                                    notified_user=sup,
                                    alert_type="DECONNEXION",
                                    severity="CRITICAL",
                                    status_alert="LEVEE"
                                )
                
                time.sleep(10) # Vérifie toutes les 10 secondes
                
        except KeyboardInterrupt:
            self.stdout.write(self.style.SUCCESS("Watchdog arrêté manuellement."))
