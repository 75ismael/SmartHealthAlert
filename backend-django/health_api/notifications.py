import firebase_admin
from firebase_admin import credentials, messaging
from django.conf import settings
import os
import logging

logger = logging.getLogger(__name__)

# Initialisation de Firebase Admin SDK
def init_firebase():
    if not firebase_admin._apps:
        cred_path = getattr(settings, 'FIREBASE_CREDENTIALS_PATH', None)
        if cred_path and os.path.exists(cred_path):
            try:
                cred = credentials.Certificate(cred_path)
                firebase_admin.initialize_app(cred)
                logger.info("Firebase Admin SDK initialisé avec succès.")
            except Exception as e:
                logger.error(f"Erreur d'initialisation de Firebase: {str(e)}")
        else:
            logger.warning("Fichier de credentials Firebase introuvable. Les Push Notifications seront désactivées.")

init_firebase()

def send_push_notification(fcm_token, title, body, data=None):
    """
    Envoie une notification push via Firebase Cloud Messaging à un appareil spécifique.
    """
    if not firebase_admin._apps:
        logger.warning(f"Simulacre de notification envoyé à {fcm_token}: [{title}] {body}")
        return False

    if not fcm_token:
        return False

    try:
        message = messaging.Message(
            notification=messaging.Notification(
                title=title,
                body=body,
            ),
            data=data or {},
            token=fcm_token,
        )
        response = messaging.send(message)
        logger.info(f"Notification envoyée avec succès: {response}")
        return True
    except Exception as e:
        logger.error(f"Échec de l'envoi de la notification Push: {str(e)}")
        return False
