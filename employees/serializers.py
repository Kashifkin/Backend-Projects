
from rest_framework import serializers

from .models import Department, Employee, Attendance, LeaveRequest


class DepartmentSerializer(serializers.ModelSerializer):
    employee_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Department
        fields = [
            "id",
            "name",
            "description",
            "employee_count",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "employee_count",
            "created_at",
        ]


class EmployeeSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(
        source="department.name",
        read_only=True,
    )
    user_username = serializers.CharField(
        source="user.username",
        read_only=True,
    )
    profile_picture = serializers.ImageField(
        source="user.profile_picture",
        read_only=True,
    )

    class Meta:
        model = Employee
        fields = [
            "id",
            "user",
            "user_username",
            "profile_picture",
            "employee_id",
            "full_name",
            "email",
            "phone",
            "department",
            "department_name",
            "job_title",
            "hire_date",
            "monthly_salary",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "user_username",
            "profile_picture",
            "department_name",
            "created_at",
            "updated_at",
        ]

    def validate_employee_id(self, value):
        value = value.strip()

        employees = Employee.objects.filter(
            employee_id__iexact=value
        )

        if self.instance:
            employees = employees.exclude(pk=self.instance.pk)

        if employees.exists():
            raise serializers.ValidationError(
                "An employee with this ID already exists."
            )

        return value

    def validate(self, attrs):
        user = attrs.get(
            "user",
            getattr(self.instance, "user", None),
        )

        if user:
            employees = Employee.objects.filter(user=user)

            if self.instance:
                employees = employees.exclude(pk=self.instance.pk)

            if employees.exists():
                raise serializers.ValidationError({
                    "user": "This account is already linked to an employee."
                })

        return attrs


class AttendanceSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(
        source="employee.full_name",
        read_only=True,
    )

    class Meta:
        model = Attendance
        fields = [
            "id",
            "employee",
            "employee_name",
            "date",
            "check_in",
            "check_out",
            "status",
            "notes",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "employee_name",
            "created_at",
        ]

    def validate(self, attrs):
        check_in = attrs.get(
            "check_in",
            getattr(self.instance, "check_in", None),
        )
        check_out = attrs.get(
            "check_out",
            getattr(self.instance, "check_out", None),
        )

        if check_in and check_out and check_out <= check_in:
            raise serializers.ValidationError({
                "check_out": (
                    "Check-out must be later than check-in. "
                    "Overnight shifts require separate handling."
                )
            })

        return attrs


class LeaveRequestSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(
        source="employee.full_name",
        read_only=True,
    )

    class Meta:
        model = LeaveRequest
        fields = [
            "id",
            "employee",
            "employee_name",
            "leave_type",
            "start_date",
            "end_date",
            "reason",
            "status",
            "reviewer",
            "review_note",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "employee",
            "employee_name",
            "status",
            "reviewer",
            "review_note",
            "created_at",
            "updated_at",
        ]

    def validate(self, attrs):
        start_date = attrs.get(
            "start_date",
            getattr(self.instance, "start_date", None),
        )
        end_date = attrs.get(
            "end_date",
            getattr(self.instance, "end_date", None),
        )

        if start_date and end_date and end_date < start_date:
            raise serializers.ValidationError({
                "end_date": "End date cannot be before start date."
            })

        return attrs
