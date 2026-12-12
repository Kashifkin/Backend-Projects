
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import *

app_name = "employees"

router = DefaultRouter()

router.register("employees", EmployeeViewSet, basename="employee")
router.register("departments", DepartmentViewSet, basename="department")
router.register("dashboard", DashboardViewSet, basename="dashboard")
router.register("attendance",AttendanceManagementViewSet,basename="attendance")
router.register("my-attendance",MyAttendanceViewSet,basename="my-attendance")
router.register("my-leave-requests",MyLeaveRequestViewSet,basename="my-leave-requests")
router.register("my-profile",MyEmployeeProfileView,basename="my-profile")
router.register("leave-requests",LeaveApprovalViewSet,basename="leave-approval",)

urlpatterns = [
    path("", include(router.urls)),
]
