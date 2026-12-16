from django.shortcuts import render
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from employees.models import Employee
from .models import *
from .serializers import *


class PayrollViewSet(viewsets.ModelViewSet):
    serializer_class = PayrollRecordSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        role = getattr(user, "role", None)

        queryset = PayrollRecord.objects.select_related("employee")

        if role in {"ADMIN", "HR"}:
            return queryset

        if role == "EMPLOYEE":
            return queryset.filter(employee__user=user)

        return queryset.none()

    def perform_create(self, serializer):
        if getattr(self.request.user, "role", None) not in {"ADMIN", "HR"}:
            raise PermissionDenied("Only HR or Admin can create payroll records.")
        serializer.save()

    def perform_update(self, serializer):
        if getattr(self.request.user, "role", None) not in {"ADMIN", "HR"}:
            raise PermissionDenied("Only HR or Admin can update payroll records.")

        record = self.get_object()

        if record.status == PayrollRecord.Status.PAID:
            raise PermissionDenied("Paid payroll records cannot be edited.")

        serializer.save()

    def perform_destroy(self, instance):
        if getattr(self.request.user, "role", None) != "ADMIN":
            raise PermissionDenied("Only Admin can delete payroll records.")

        if instance.status == PayrollRecord.Status.PAID:
            raise PermissionDenied("Paid payroll records cannot be deleted.")

        instance.delete()
