from django.core.management.base import BaseCommand
from django.utils import timezone
from health_api.models import HealthMetric, Alert
from datetime import timedelta


class Command(BaseCommand):
    help = (
        "Nettoie les anciennes données pour éviter la saturation de la base de données"
    )

    def add_arguments(self, parser):
        parser.add_argument(
            "--days", type=int, default=30, help="Nombre de jours de rétention"
        )

    def handle(self, *args, **options):
        days = options["days"]
        cutoff_date = timezone.now() - timedelta(days=days)

        # 1. Supprimer les métriques normales anciennes
        # On ne garde que les alertes
        metrics_to_delete = HealthMetric.objects.filter(timestamp__lt=cutoff_date)
        count = metrics_to_delete.count()
        metrics_to_delete.delete()

        self.stdout.write(
            self.style.SUCCESS(
                f"Succès : {count} métriques anciennes supprimées (Rétention: {days} jours)"
            )
        )

        # Note pédagogique : Dans un système réel, on pourrait agréger avant de supprimer.
        self.stdout.write(
            self.style.NOTICE(
                "Conseil : Ce script peut être planifié avec une tâche CRON pour s'exécuter chaque nuit."
            )
        )
