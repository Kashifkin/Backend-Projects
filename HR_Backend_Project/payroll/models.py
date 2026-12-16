from django.db import models

# Create your models here.
from employees.models import Employee


class PayrollRecord(models.Model):
    class Status(models.TextChoices):
        DRAFT = "DRAFT", "Draft"
        APPROVED = "APPROVED", "Approved"
        PAID = "PAID", "Paid"

    employee = models.ForeignKey(
        Employee,
        on_delete=models.PROTECT,
        related_name="payroll_records",
    )
    pay_period_start = models.DateField()
    pay_period_end = models.DateField()

    basic_salary = models.DecimalField(
        max_digits=12, decimal_places=2, default=0
    )
    allowances = models.DecimalField(
        max_digits=12, decimal_places=2, default=0
    )
    bonus = models.DecimalField(
        max_digits=12, decimal_places=2, default=0
    )
    deductions = models.DecimalField(
        max_digits=12, decimal_places=2, default=0
    )

    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.DRAFT,
    )
    payment_date = models.DateField(null=True, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-pay_period_end"]
        constraints = [
            models.UniqueConstraint(
                fields=[
                    "employee",
                    "pay_period_start",
                    "pay_period_end",
                ],
                name="unique_employee_pay_period",
            )
        ]

    @property
    def gross_pay(self):
        return self.basic_salary + self.allowances + self.bonus

    @property
    def net_pay(self):
        return self.gross_pay - self.deductions

    def __str__(self):
        return f"{self.employee.full_name} - {self.pay_period_end}"
