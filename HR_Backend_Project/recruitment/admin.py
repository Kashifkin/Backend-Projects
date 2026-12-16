
from django.contrib import admin
from .models import JobOpening, CandidateApplication


@admin.register(JobOpening)
class JobOpeningAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "department",
        "employment_type",
        "vacancies",
        "status",
        "closing_date",
    )
    list_filter = ("status", "department", "employment_type")
    search_fields = ("title", "department")
    readonly_fields = ("created_at", "updated_at")


@admin.register(CandidateApplication)
class CandidateApplicationAdmin(admin.ModelAdmin):
    list_display = (
        "full_name",
        "email",
        "job",
        "stage",
        "interview_date",
    )
    list_filter = ("stage", "job")
    search_fields = ("full_name", "email", "job__title")
    readonly_fields = ("created_at", "updated_at")


