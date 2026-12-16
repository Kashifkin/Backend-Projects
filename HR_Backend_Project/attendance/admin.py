from django.contrib import admin

# Register your models here.

from django.contrib import admin
from .models import Attendance


@admin.register(Attendance)
class AttendanceAdmin(admin.ModelAdmin):
    list_display = (
        "employee",
        "date",
        "clock_in",
        "clock_out",
        "status",
    )
    list_filter = ("status", "date")
    search_fields = (
        "employee__username",
        "employee__first_name",
        "employee__last_name",
    )
    date_hierarchy = "date"
    ordering = ("-date",)