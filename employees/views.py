
from datetime import time
from django.db import IntegrityError, transaction
from django.db.models import Count, IntegerField, OuterRef, Subquery, Value
from django.db.models.functions import Coalesce
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.response import Response
from accounts.models import User
from .models import *
from .serializers import *


# PERMISSIONS

class IsHROrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        return (
            user.is_superuser
            or user.role in [User.Role.ADMIN, User.Role.HR]
        )


# DEPARTMENT MANAGEMENT

class DepartmentViewSet(viewsets.ModelViewSet):
    serializer_class = DepartmentSerializer
    permission_classes = [IsHROrAdmin]
    http_method_names = [
        "get", "post", "patch", "delete", "head", "options"
    ]

    def get_queryset(self):
        active_employee_count = (
            Employee.objects.filter(
                department_id=OuterRef("pk"),
                status=Employee.Status.ACTIVE,
            )
            .values("department_id")
            .annotate(total=Count("id"))
            .values("total")[:1]
        )

        return Department.objects.annotate(
            employee_count=Coalesce(
                Subquery(
                    active_employee_count,
                    output_field=IntegerField(),
                ),
                Value(0),
            )
        ).order_by("name")

    def perform_destroy(self, department):
        if department.employees.exists():
            raise ValidationError({
                "detail": "Reassign employees before deleting this department."
            })

        department.delete()


# EMPLOYEE MANAGEMENT

class EmployeeViewSet(viewsets.ModelViewSet):
    serializer_class = EmployeeSerializer
    permission_classes = [IsHROrAdmin]
    http_method_names = [
        "get", "post", "patch", "delete", "head", "options"
    ]

    def get_queryset(self):
        employees = Employee.objects.select_related(
            "department", "user"
        )

        search = self.request.query_params.get("search", "").strip()

        if search:
            matching_ids = set()

            matching_ids.update(
                Employee.objects.filter(
                    employee_id__icontains=search
                ).values_list("id", flat=True)
            )
            matching_ids.update(
                Employee.objects.filter(
                    full_name__icontains=search
                ).values_list("id", flat=True)
            )
            matching_ids.update(
                Employee.objects.filter(
                    email__icontains=search
                ).values_list("id", flat=True)
            )
            matching_ids.update(
                Employee.objects.filter(
                    job_title__icontains=search
                ).values_list("id", flat=True)
            )

            employees = employees.filter(id__in=matching_ids)

        department_id = self.request.query_params.get("department")

        if department_id:
            employees = employees.filter(
                department_id=department_id
            )

        employee_status = self.request.query_params.get("status")

        if employee_status:
            employees = employees.filter(
                status=employee_status.upper()
            )

        return employees.order_by("full_name")

    def perform_destroy(self, employee):
        # Keep employee history by marking the employee inactive.
        employee.status = Employee.Status.INACTIVE
        employee.save(update_fields=["status", "updated_at"])


# HR DASHBOARD

class DashboardViewSet(viewsets.ViewSet):
    permission_classes = [IsHROrAdmin]

    def list(self, request):
        active_employees = Employee.objects.filter(
            status=Employee.Status.ACTIVE
        )
        inactive_employees = Employee.objects.filter(
            status=Employee.Status.INACTIVE
        )

        departments = Department.objects.all()

        department_data = []

        for department in departments:
            count = Employee.objects.filter(
                department=department,
                status=Employee.Status.ACTIVE,
            ).count()

            department_data.append({
                "name": department.name,
                "count": count,
            })

        recent_employees = Employee.objects.select_related(
            "department", "user"
        ).order_by("-created_at")[:5]

        return Response({
            "total_employees": Employee.objects.count(),
            "active_employees": active_employees.count(),
            "inactive_employees": inactive_employees.count(),
            "departments": departments.count(),
            "recent_employees": EmployeeSerializer(
                recent_employees,
                many=True,
            ).data,
            "employees_by_department": department_data,
        })


# EMPLOYEE ATTENDANCE

class MyAttendanceViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AttendanceSerializer
    permission_classes = [permissions.IsAuthenticated]

    WORK_START = time(9, 0)
    LATE_AFTER = time(9, 15)
    WORK_END = time(17, 0)

    def get_employee(self):
        employee = Employee.objects.filter(
            user=self.request.user
        ).first()

        if employee is None:
            raise ValidationError({
                "detail": (
                    "Your account is not linked to an employee profile. "
                    "Please contact HR."
                )
            })

        if employee.status != Employee.Status.ACTIVE:
            raise ValidationError({
                "detail": "Inactive employees cannot record attendance."
            })

        return employee

    def get_queryset(self):
        employee = Employee.objects.filter(
            user=self.request.user
        ).first()

        if employee is None:
            return Attendance.objects.none()

        records = Attendance.objects.filter(
            employee=employee
        )

        date_from = self.request.query_params.get("date_from")
        date_to = self.request.query_params.get("date_to")

        if date_from:
            records = records.filter(date__gte=date_from)

        if date_to:
            records = records.filter(date__lte=date_to)

        return records.order_by("-date")

    @action(detail=False, methods=["post"], url_path="check-in")
    def check_in(self, request):
        employee = self.get_employee()

        now_datetime = timezone.localtime()
        today = now_datetime.date()
        now = now_datetime.time().replace(tzinfo=None)

        # Attendance is available Monday through Friday.
        if today.weekday() >= 5:
            raise ValidationError({
                "detail": (
                    "Attendance check-in is only available Monday to Friday."
                )
            })

        try:
            with transaction.atomic():
                record = Attendance.objects.select_for_update().filter(
                    employee=employee,
                    date=today,
                ).first()

                if record and record.check_in:
                    raise ValidationError({
                        "detail": "You have already checked in today."
                    })

                if now > self.LATE_AFTER:
                    attendance_status = Attendance.Status.LATE
                else:
                    attendance_status = Attendance.Status.PRESENT

                if record is None:
                    record = Attendance.objects.create(
                        employee=employee,
                        date=today,
                        check_in=now,
                        status=attendance_status,
                    )
                else:
                    # Allow an auto-marked absent record to be corrected.
                    record.check_in = now
                    record.status = attendance_status
                    record.save(update_fields=["check_in", "status"])

        except IntegrityError:
            raise ValidationError({
                "detail": "An attendance record already exists for today."
            })

        return Response(
            AttendanceSerializer(record).data,
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=["post"], url_path="check-out")
    def check_out(self, request):
        employee = self.get_employee()

        now_datetime = timezone.localtime()
        today = now_datetime.date()
        now = now_datetime.time().replace(tzinfo=None)

        if today.weekday() >= 5:
            raise ValidationError({
                "detail": (
                    "Attendance check-out is only available Monday to Friday."
                )
            })

        with transaction.atomic():
            record = Attendance.objects.select_for_update().filter(
                employee=employee,
                date=today,
            ).first()

            if record is None or record.check_in is None:
                raise ValidationError({
                    "detail": "You must check in before checking out."
                })

            if record.check_out:
                raise ValidationError({
                    "detail": "You have already checked out today."
                })

            if now <= record.check_in:
                raise ValidationError({
                    "detail": "Check-out must be later than check-in."
                })

            record.check_out = now
            record.save(update_fields=["check_out"])

        return Response(AttendanceSerializer(record).data)


# EMPLOYEE LEAVE REQUESTS

class MyLeaveRequestViewSet(viewsets.ModelViewSet):
    serializer_class = LeaveRequestSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        employee = Employee.objects.filter(
            user=self.request.user
        ).first()

        if employee is None:
            return LeaveRequest.objects.none()

        return LeaveRequest.objects.filter(
            employee=employee
        ).order_by("-created_at")

    def perform_create(self, serializer):
        employee = Employee.objects.filter(
            user=self.request.user
        ).first()

        if employee is None:
            raise ValidationError({
                "detail": (
                    "Your account is not linked to an employee profile. "
                    "Please contact HR."
                )
            })

        if employee.status != Employee.Status.ACTIVE:
            raise ValidationError({
                "detail": "Inactive employees cannot submit leave requests."
            })

        serializer.save(employee=employee)


# EMPLOYEE SELF-SERVICE PROFILE

class MyEmployeeProfileView(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        employee = Employee.objects.select_related(
            "department", "user"
        ).filter(user=request.user).first()

        if employee is None:
            raise ValidationError({
                "detail": (
                    "Your account is not linked to an employee profile."
                )
            })

        return Response(EmployeeSerializer(employee).data)


# HR LEAVE APPROVALS

class LeaveApprovalViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = LeaveRequestSerializer
    permission_classes = [IsHROrAdmin]

    def get_queryset(self):
        requests = LeaveRequest.objects.select_related(
            "employee", "reviewer"
        )

        status_filter = self.request.query_params.get(
            "status", ""
        ).strip().upper()

        if status_filter:
            requests = requests.filter(status=status_filter)

        return requests.order_by("-created_at")

    def review_leave_request(self, request, pk, new_status):
        try:
            leave_request = self.get_queryset().get(pk=pk)
        except LeaveRequest.DoesNotExist:
            raise NotFound("Leave request not found.")

        if leave_request.status != LeaveRequest.Status.PENDING:
            raise ValidationError({
                "detail": "This leave request has already been reviewed."
            })

        leave_request.status = new_status
        leave_request.reviewer = request.user
        leave_request.review_note = request.data.get("review_note", "")

        leave_request.save(update_fields=[
            "status",
            "reviewer",
            "review_note",
            "updated_at",
        ])

        return Response(LeaveRequestSerializer(leave_request).data)

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        return self.review_leave_request(
            request,
            pk,
            LeaveRequest.Status.APPROVED,
        )

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        return self.review_leave_request(
            request,
            pk,
            LeaveRequest.Status.REJECTED,
        )


# HR ATTENDANCE MANAGEMENT

class AttendanceManagementViewSet(viewsets.ModelViewSet):
    serializer_class = AttendanceSerializer
    permission_classes = [IsHROrAdmin]
    http_method_names = [
        "get", "post", "patch", "head", "options"
    ]

    def get_queryset(self):
        records = Attendance.objects.select_related("employee")

        employee_id = self.request.query_params.get("employee")
        status_filter = self.request.query_params.get("status")
        date_filter = self.request.query_params.get("date")

        if employee_id:
            records = records.filter(employee_id=employee_id)

        if status_filter:
            records = records.filter(status=status_filter.upper())

        if date_filter:
            records = records.filter(date=date_filter)

        return records.order_by("-date", "-check_in")

    def perform_create(self, serializer):
        employee = serializer.validated_data.get("employee")

        if employee is None:
            raise ValidationError({
                "employee": "Please select an employee."
            })

        if employee.status != Employee.Status.ACTIVE:
            raise ValidationError({
                "employee": (
                    "Cannot create attendance for an inactive employee."
                )
            })

        serializer.save()
