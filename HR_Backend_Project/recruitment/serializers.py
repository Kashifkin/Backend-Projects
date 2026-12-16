
from rest_framework import serializers
from .models import *


class JobOpeningSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobOpening
        fields = "__all__"
        read_only_fields = ["created_at", "updated_at"]

    def validate(self, attrs):
        minimum = attrs.get(
            "salary_min",
            getattr(self.instance, "salary_min", None),
        )
        maximum = attrs.get(
            "salary_max",
            getattr(self.instance, "salary_max", None),
        )

        if (
            minimum is not None
            and maximum is not None
            and minimum > maximum
        ):
            raise serializers.ValidationError(
                "Minimum salary cannot exceed maximum salary."
            )

        return attrs


class CandidateApplicationSerializer(serializers.ModelSerializer):
    job_title = serializers.CharField(
        source="job.title", read_only=True
    )

    class Meta:
        model = CandidateApplication
        fields = "__all__"
        read_only_fields = ["created_at", "updated_at"]

    def validate(self, attrs):
        stage = attrs.get(
            "stage", getattr(self.instance, "stage", None)
        )
        hired_employee = attrs.get(
            "hired_employee",
            getattr(self.instance, "hired_employee", None),
        )

        if stage == CandidateApplication.Stage.HIRED and not hired_employee:
            raise serializers.ValidationError({
                "hired_employee":
                    "Link an employee record when marking a candidate hired."
            })

        return attrs
