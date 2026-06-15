from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    DeviceViewSet,
    PatientViewSet,
    PatientViewSet,
    MetricViewSet,
    AlertViewSet,
    RegisterView,
    VerifyTOTPView,
    UserMeView,
)

router = DefaultRouter()
router.register(r"devices", DeviceViewSet, basename="device")
router.register(r"patients", PatientViewSet, basename="patient")
router.register(r"metrics", MetricViewSet, basename="metric")
router.register(r"alerts", AlertViewSet, basename="alert")

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("verify-2fa/", VerifyTOTPView.as_view(), name="verify-2fa"),
    path("users/me/", UserMeView.as_view(), name="user-me"),
    path("", include(router.urls)),
]
