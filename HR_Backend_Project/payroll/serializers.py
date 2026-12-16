
from rest_framework import serializers
from .models import PayrollRecord


class PayrollRecordSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(
        source="employee.full_name", read_only=True
    )
    gross_pay = serializers.DecimalField(
        max_digits=12, decimal_places=2, read_only=True
    )
    net_pay = serializers.DecimalField(
        max_digits=12, decimal_places=2, read_only=True
    )

    class Meta:
        model = PayrollRecord
        fields = "__all__"
        read_only_fields = ["created_at", "updated_at"]

    def validate(self, attrs):
        start = attrs.get(
            "pay_period_start",
            getattr(self.instance, "pay_period_start", None),
        )
        end = attrs.get(
            "pay_period_end",
            getattr(self.instance, "pay_period_end", None),
        )

        if start and end and start > end:
            raise serializers.ValidationError(
                "Pay period end must be on or after its start."
            )

        for field in ("basic_salary", "allowances", "bonus", "deductions"):
            value = attrs.get(
                field, getattr(self.instance, field, 0)
            )
            if value is not None and value < 0:
                raise serializers.ValidationError({
                    field: "Amount cannot be negative."
                })

        return attrs
