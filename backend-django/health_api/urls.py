from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ProfileViewSet, DeviceViewSet, HealthMetricViewSet, 
    AlertViewSet, EmergencyContactViewSet, ThresholdConfigViewSet
)

router = DefaultRouter()
router.register(r'profiles', ProfileViewSet)
router.register(r'devices', DeviceViewSet)
router.register(r'metrics', HealthMetricViewSet)
router.register(r'alerts', AlertViewSet)
router.register(r'contacts', EmergencyContactViewSet)
router.register(r'thresholds', ThresholdConfigViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
