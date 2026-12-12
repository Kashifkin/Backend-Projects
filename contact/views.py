
import logging

from django.conf import settings
from django.core.mail import EmailMessage
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .serializers import ContactMessageSerializer

logger = logging.getLogger(__name__)


class ContactMessageView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = ContactMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Save the visitor's message in the database.
        contact_message = serializer.save()

        recipient = getattr(settings, "CONTACT_EMAIL", "").strip()

        if not recipient:
            logger.error(
                "CONTACT_EMAIL is not configured. "
                "Contact message %s was saved but not emailed.",
                contact_message.pk,
            )
            return Response(
                {
                    "detail": (
                        "Your message was saved, but email delivery "
                        "is not configured. Please contact the administrator."
                    ),
                    "id": contact_message.pk,
                },
                status=status.HTTP_201_CREATED,
            )

        try:
            email = EmailMessage(
                subject=f"PeopleDesk contact: {contact_message.subject}",
                body=(
                    f"New Contact Us message received.\n\n"
                    f"Name: {contact_message.name}\n"
                    f"Email: {contact_message.email}\n"
                    f"Subject: {contact_message.subject}\n\n"
                    f"Message:\n{contact_message.message}"
                ),
                from_email=settings.DEFAULT_FROM_EMAIL,
                to=[recipient],
                reply_to=[contact_message.email],
            )
            email.send(fail_silently=False)

        except Exception:
            logger.exception(
                "Could not email contact message %s",
                contact_message.pk,
            )
            return Response(
                {
                    "detail": (
                        "Your message was saved, but the email could "
                        "not be sent. Please try again later."
                    ),
                    "id": contact_message.pk,
                },
                status=status.HTTP_201_CREATED,
            )

        return Response(
            {
                "detail": "Your message has been received successfully.",
                "id": contact_message.pk,
            },
            status=status.HTTP_201_CREATED,
        )
