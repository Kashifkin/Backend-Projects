import logging
from employees.models import Employee
from django.conf import settings
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import default_token_generator
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode

from rest_framework import generics, permissions, status, viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from .models import User
from .serializers import (
    RegisterSerializer,
    UserSerializer,
    AdminUserSerializer,
)

logger = logging.getLogger(__name__)


class IsAdminOrHR(permissions.BasePermission):
    """Allow only authenticated administrators and HR users."""

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        if request.user.is_superuser:
            return True

        return request.user.role in [User.Role.ADMIN, User.Role.HR]


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]



class MeView(generics.RetrieveUpdateAPIView):
    """Allow users to view and update their own profile."""

    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    http_method_names = ["get", "patch", "head", "options"]

    def get_object(self):
        return self.request.user

    def retrieve(self, request, *args, **kwargs):
        response = super().retrieve(request, *args, **kwargs)

        # A user is an employee only if they have an active
        # employee profile linked to their account.
        response.data["is_employee"] = Employee.objects.filter(
            user=request.user,
            status=Employee.Status.ACTIVE,
        ).exists()

        return response

    def update(self, request, *args, **kwargs):
        response = super().update(request, *args, **kwargs)

        response.data["is_employee"] = Employee.objects.filter(
            user=request.user,
            status=Employee.Status.ACTIVE,
        ).exists()

        return response


class AdminUserViewSet(viewsets.ModelViewSet):
    """Allow HR and administrators to manage user accounts."""

    serializer_class = AdminUserSerializer
    permission_classes = [IsAdminOrHR]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    http_method_names = ["get", "post", "patch", "head", "options"]

    def get_queryset(self):
        current_user = self.request.user

        if current_user.is_superuser:
            return User.objects.all().order_by("id")

        if current_user.role == User.Role.ADMIN:
            return User.objects.all().order_by("id")

        # HR users cannot view administrator accounts.
        return User.objects.exclude(
            role=User.Role.ADMIN
        ).order_by("id")

    def perform_create(self, serializer):
        current_user = self.request.user
        new_role = serializer.validated_data.get(
            "role", User.Role.EMPLOYEE
        )

        is_admin = (
            current_user.is_superuser
            or current_user.role == User.Role.ADMIN
        )

        if new_role == User.Role.ADMIN and not is_admin:
            raise PermissionDenied(
                "Only an administrator can create administrator accounts."
            )

        serializer.save()

    def perform_update(self, serializer):
        current_user = self.request.user
        target_user = self.get_object()

        if target_user.is_superuser and not current_user.is_superuser:
            raise PermissionDenied(
                "Only a Django superuser can modify a superuser account."
            )

        new_role = serializer.validated_data.get("role")

        is_admin = (
            current_user.is_superuser
            or current_user.role == User.Role.ADMIN
        )

        if new_role == User.Role.ADMIN and not is_admin:
            raise PermissionDenied(
                "Only an administrator can assign the Admin role."
            )

        serializer.save()


class AccountStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response({
            "id": request.user.id,
            "username": request.user.username,
            "role": request.user.role,
        })


class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]

    def post(self, request):
        email = request.data.get("email", "")

        if not isinstance(email, str) or not email.strip():
            return Response(
                {"email": "Please enter your email address."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        email = email.strip()

        users = User.objects.filter(
            email__iexact=email,
            is_active=True,
        )

        frontend_url = getattr(
            settings,
            "FRONTEND_URL",
            "http://localhost:5173",
        ).rstrip("/")

        for user in users:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)

            reset_url = (
                f"{frontend_url}/reset-password"
                f"?uid={uid}&token={token}"
            )

            subject = "Reset your PeopleDesk password"
            message = (
                f"Hello {user.get_username()},\n\n"
                "We received a request to reset your PeopleDesk password.\n\n"
                f"Use this link to choose a new password:\n{reset_url}\n\n"
                "If you did not request this, you can ignore this email."
            )

            try:
                send_mail(
                    subject,
                    message,
                    settings.DEFAULT_FROM_EMAIL,
                    [user.email],
                    fail_silently=False,
                )
            except Exception:
                # Record the error without revealing whether the email exists.
                logger.exception("Unable to send password-reset email.")

        return Response({
            "detail": (
                "If an active account matches that email address, "
                "a password-reset link will be sent."
            )
        })


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]

    def post(self, request):
        uid = request.data.get("uid")
        token = request.data.get("token")
        password = request.data.get("password")
        password_confirm = request.data.get("password_confirm")

        if not all([
            isinstance(uid, str) and uid,
            isinstance(token, str) and token,
            isinstance(password, str) and password,
            isinstance(password_confirm, str) and password_confirm,
        ]):
            return Response(
                {
                    "detail": (
                        "Reset link details and both password fields "
                        "are required."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if password != password_confirm:
            return Response(
                {"password_confirm": "Passwords do not match."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user_id = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=user_id, is_active=True)
        except (
            ValueError,
            TypeError,
            OverflowError,
            UnicodeDecodeError,
            User.DoesNotExist,
        ):
            return Response(
                {"detail": "This reset link is invalid or has expired."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not default_token_generator.check_token(user, token):
            return Response(
                {"detail": "This reset link is invalid or has expired."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            validate_password(password, user=user)
        except ValidationError as error:
            return Response(
                {"password": list(error.messages)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(password)
        user.save(update_fields=["password"])

        return Response({
            "detail": (
                "Your password has been reset successfully. "
                "You can now sign in with your new password."
            )
        })