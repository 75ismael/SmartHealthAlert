import os
import django
import random
from datetime import timedelta

from django.utils import timezone
from django.contrib.auth.models import User
from health_api.models import Alert, Device, HealthMetric, Profile, ThresholdConfig

# Set up Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'smarthealth_backend.settings')
django.setup()


def create_sample_data():
    # 1. Create a Superuser
    if not User.objects.filter(username='admin').exists():
        User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
        print("Superuser 'admin' created (password: admin123)")

    # 2. Create a Patient
    if not User.objects.filter(username='patient1').exists():
        u = User.objects.create_user(
            'patient1', password='password123',
            first_name='Jean', last_name='Dupont'
        )
        p = Profile.objects.create(
            user=u, role='PATIENT',
            phone_number='0601020304', blood_type='A+'
        )
        ThresholdConfig.objects.create(
            patient=p, min_heart_rate=60, max_heart_rate=100
        )
        print("Patient 'patient1' created")
    else:
        p = Profile.objects.get(user__username='patient1')

    # 3. Create a Device
    d, created = Device.objects.get_or_create(
        device_id='AA:BB:CC:DD:EE:FF',
        defaults={'patient': p, 'status': 'ONLINE'}
    )
    if created:
        print("Device created")

    # 4. Create some Health Metrics
    now = timezone.now()
    for i in range(20):
        HealthMetric.objects.create(
            device=d,
            heart_rate=random.randint(65, 95),
            spo2=random.uniform(97.0, 99.5),
            timestamp=now - timedelta(minutes=i * 5)
        )
    print("20 health metrics created")

    # 5. Create an Alert
    Alert.objects.create(
        device=d,
        alert_type='HIGH_HR',
        severity='WARNING',
        description='Rythme cardiaque à 105 BPM détecté à 14:30',
        is_resolved=False
    )
    print("Sample alert created")


if __name__ == '__main__':
    create_sample_data()
