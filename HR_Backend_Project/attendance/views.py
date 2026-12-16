from django.utils import timezone
from rest_framework import generics, mixins, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from .models import Attendance
from .serializers import AttendanceSerializer, AttendanceManagementSerializer


class IsHROrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        if user.is_superuser:
            return True

        return user.role in [User.Role.ADMIN, User.Role.HR]


class ClockInView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        today = timezone.localdate()
        now = timezone.now()

        attendance, created = Attendance.objects.get_or_create(
            employee=request.user,
            date=today,
            defaults={
                "clock_in": now,
                "status": Attendance.Status.PRESENT,
            },
        )

        if not created:
            if attendance.clock_in is not None:
                return Response(
                    {"detail": "You have already clocked in today."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            attendance.clock_in = now
            attendance.status = Attendance.Status.PRESENT
            attendance.save(
                update_fields=["clock_in", "status", "updated_at"]
            )

        response_status = status.HTTP_201_CREATED if created else status.HTTP_200_OK

        return Response(
            AttendanceSerializer(attendance).data,
            status=response_status,
        )


class ClockOutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        today = timezone.localdate()

        try:
            attendance = Attendance.objects.get(
                employee=request.user,
                date=today,
            )
        except Attendance.DoesNotExist:
            return Response(
                {"detail": "You must clock in before clocking out."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if attendance.clock_in is None:
            return Response(
                {"detail": "You must clock in before clocking out."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if attendance.clock_out is not None:
            return Response(
                {"detail": "You have already clocked out today."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        attendance.clock_out = timezone.now()
        attendance.save(update_fields=["clock_out", "updated_at"])

        return Response(AttendanceSerializer(attendance).data)


class MyAttendanceView(generics.ListAPIView):
    serializer_class = AttendanceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Attendance.objects.filter(
            employee=self.request.user
        ).order_by("-date")


class AttendanceManagementViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.CreateModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = AttendanceManagementSerializer
    permission_classes = [IsHROrAdmin]

    queryset = Attendance.objects.select_related("employee").all()

    def get_queryset(self):
        queryset = super().get_queryset()

        date = self.request.query_params.get("date")
        employee_id = self.request.query_params.get("employee")
        attendance_status = self.request.query_params.get("status")

        if date:
            queryset = queryset.filter(date=date)

        if employee_id:
            queryset = queryset.filter(employee_id=employee_id)

        if attendance_status:
            queryset = queryset.filter(status=attendance_status)

        return queryset