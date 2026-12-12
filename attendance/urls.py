from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import *


router = DefaultRouter()
router.register(
    "manage",
    AttendanceManagementViewSet,
    basename="attendance-management",
)

urlpatterns = [
    path("clock-in/", ClockInView.as_view(), name="clock-in"),
    path("clock-out/", ClockOutView.as_view(), name="clock-out"),
    path("my/", MyAttendanceView.as_view(), name="my-attendance"),
    path("", include(router.urls)),
]