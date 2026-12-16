from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from .models import *
from .serializers import *


def can_manage_recruitment(user):
    return getattr(user, "role", None) in {"ADMIN", "HR"}


class JobOpeningViewSet(viewsets.ModelViewSet):
    serializer_class = JobOpeningSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = JobOpening.objects.all()
        if can_manage_recruitment(self.request.user):
            return queryset
        return queryset.filter(status=JobOpening.Status.OPEN)

    def perform_create(self, serializer):
        if not can_manage_recruitment(self.request.user):
            raise PermissionDenied("Only HR or Admin can create job openings.")
        serializer.save()

    def perform_update(self, serializer):
        if not can_manage_recruitment(self.request.user):
            raise PermissionDenied("Only HR or Admin can update job openings.")
        serializer.save()

    def perform_destroy(self, instance):
        if not can_manage_recruitment(self.request.user):
            raise PermissionDenied("Only HR or Admin can delete job openings.")
        instance.delete()


class CandidateApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = CandidateApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if can_manage_recruitment(self.request.user):
            return CandidateApplication.objects.select_related(
                "job", "hired_employee"
            )
        return CandidateApplication.objects.none()

    def perform_create(self, serializer):
        if not can_manage_recruitment(self.request.user):
            raise PermissionDenied(
                "Only HR or Admin can create candidate applications through this endpoint."
            )
        serializer.save()

    def perform_update(self, serializer):
        if not can_manage_recruitment(self.request.user):
            raise PermissionDenied("Only HR or Admin can update applications.")
        serializer.save()

    def perform_destroy(self, instance):
        if not can_manage_recruitment(self.request.user):
            raise PermissionDenied("Only HR or Admin can delete applications.")
        instance.delete()
