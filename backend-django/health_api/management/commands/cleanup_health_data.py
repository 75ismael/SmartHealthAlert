from django.core.management.base import BaseCommand
from django.utils import timezone
from health_api.models import Metric
from datetime import timedelta


class Command(BaseCommand):
    help = (
        "Nettoie les anciennes données pour éviter la saturation de la base de données"
    )

    def add_arguments(self, parser):
        parser.add_argument(
            "--days", type=int, default=1, help="Nombre de jours de rétention"
        )
        parser.add_argument(
            "--hours", type=int, default=24, help="Nombre d'heures de rétention (prioritaire sur --days)"
        )

    def handle(self, *args, **options):
        days = options["days"]
        hours = options["hours"]
        
        # Determine cutoff based on arguments
        if hours != 24:
            cutoff_date = timezone.now() - timedelta(hours=hours)
            retention_str = f"{hours} heures"
        else:
            cutoff_date = timezone.now() - timedelta(days=days)
            retention_str = f"{days} jours"

        # Supprimer les métriques normales anciennes
        metrics_to_delete = Metric.objects.filter(timestamp__lt=cutoff_date)
        count = metrics_to_delete.count()
        metrics_to_delete.delete()

        self.stdout.write(
            self.style.SUCCESS(
                f"Succès : {count} métriques anciennes supprimées (Rétention: {retention_str})"
            )
        )

        self.stdout.write(
            self.style.NOTICE(
                "Conseil : Ce script peut être planifié avec une tâche CRON pour s'exécuter chaque nuit."
            )
        )
