from django.contrib import admin

# Register your models here.

from .models import PayrollRecord


@admin.register(PayrollRecord)
class PayrollRecordAdmin(admin.ModelAdmin):
    list_display = (
        "employee",
        "pay_period_start",
        "pay_period_end",
        "basic_salary",
        "status",
        "payment_date",
    )
    list_filter = ("status", "pay_period_start", "pay_period_end")
    search_fields = ("employee__full_name",)
    readonly_fields = ("created_at", "updated_at")
    date_hierarchy = "pay_period_end"
