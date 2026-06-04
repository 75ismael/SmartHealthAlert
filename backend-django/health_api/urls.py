from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    DeviceViewSet,
    PatientViewSet,
    ThresholdViewSet,
    MetricViewSet,
    AlertViewSet,
)

router = DefaultRouter()
router.register(r"devices", DeviceViewSet, basename="device")
router.register(r"patients", PatientViewSet, basename="patient")
router.register(r"thresholds", ThresholdViewSet, basename="threshold")
router.register(r"metrics", MetricViewSet, basename="metric")
router.register(r"alerts", AlertViewSet, basename="alert")

urlpatterns = [
    path("", include(router.urls)),
]
