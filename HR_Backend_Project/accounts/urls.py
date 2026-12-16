from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import *

app_name = "accounts"

router = DefaultRouter()
router.register("users", AdminUserViewSet, basename="user")

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("me/", MeView.as_view(), name="me"),
    path("auth/status/",AccountStatusView.as_view(),name="auth-status",),
    path("password-reset/request/",PasswordResetRequestView.as_view(),name="password-reset-request"),
    path("password-reset/confirm/",PasswordResetConfirmView.as_view(),name="password-reset-confirm",),
    path("", include(router.urls)),
]