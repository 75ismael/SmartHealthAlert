from rest_framework import viewsets, permissions, status, views
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken
import pyotp
from .models import Device, Patient, Metric, Alert
from .serializers import (
    DeviceSerializer,
    PatientSerializer,
    MetricSerializer,
    AlertSerializer,
    RegisterSerializer,
    VerifyTOTPSerializer,
    UserSerializer,
)

User = get_user_model()

class RegisterView(views.APIView):
    """REC-01 : Inscription autonome de l'encadrant"""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response({
                "message": "Inscription réussie.",
                "totp_secret": user.totp_secret # A afficher à l'utilisateur sous forme de QR Code dans la vraie vie
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class VerifyTOTPView(views.APIView):
    """REC-00 : Vérification 2FA pour valider la connexion"""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = VerifyTOTPSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            totp_code = serializer.validated_data['totp_code']
            try:
                user = User.objects.get(email=email)
            except User.DoesNotExist:
                return Response({"error": "Utilisateur introuvable."}, status=status.HTTP_404_NOT_FOUND)
            
            if not user.totp_secret:
                # Si pas de secret généré (ex: admin de base), on passe par sécurité ou on refuse.
                return Response({"error": "La 2FA n'est pas configurée pour ce compte."}, status=status.HTTP_400_BAD_REQUEST)

            totp = pyotp.TOTP(user.totp_secret)
            if totp.verify(totp_code):
                # 2FA Réussie, on génère le token JWT
                refresh = RefreshToken.for_user(user)
                return Response({
                    "access": str(refresh.access_token),
                    "refresh": str(refresh),
                    "message": "Authentification 2FA réussie."
                }, status=status.HTTP_200_OK)
            else:
                return Response({"error": "Code TOTP invalide."}, status=status.HTTP_401_UNAUTHORIZED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserMeView(views.APIView):
    """Permet à l'utilisateur de récupérer et gérer ses informations de compte"""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    def put(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class DeviceViewSet(viewsets.ModelViewSet):
    """
    Gestion du parc de bracelets ESP32.
    Seul le personnel authentifié peut voir ou modifier les terminaux.
    """

    queryset = Device.objects.all()
    serializer_class = DeviceSerializer
    permission_classes = [permissions.IsAuthenticated]


class PatientViewSet(viewsets.ModelViewSet):
    """
    Gestion des patients (bénéficiaires passifs).
    Un encadrant ne voit que les patients qu'il supervise.
    """

    serializer_class = PatientSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Filtre pour n'afficher que les patients liés à l'utilisateur
        return Patient.objects.filter(supervisors=self.request.user)

    def perform_create(self, serializer):
        # Associe automatiquement l'utilisateur connecté au patient créé
        patient = serializer.save()
        patient.supervisors.add(self.request.user)



class MetricViewSet(viewsets.ModelViewSet):
    """
    Flux de données de santé (Fréquence cardiaque, SpO2).
    L'ESP32 doit pouvoir poster sans authentification utilisateur.
    """

    serializer_class = MetricSerializer

    def get_permissions(self):
        """
        Le POST (create) est en AllowAny pour l'ESP32.
        La consultation (GET) requiert une authentification.
        """
        if self.action == "create":
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        # Un utilisateur ne voit que les constantes de ses patients suivis
        return Metric.objects.filter(patient__supervisors=self.request.user)


class AlertViewSet(viewsets.ModelViewSet):
    """
    Historique et suivi des alertes critiques déclenchées.
    """

    serializer_class = AlertSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # L'encadrant ne voit que les alertes concernant ses patients
        return Alert.objects.filter(patient__supervisors=self.request.user)
