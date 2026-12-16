from django.db import models
from employees.models import Employee
from django.conf import settings


class JobOpening(models.Model):
    class Status(models.TextChoices):
        DRAFT = "DRAFT", "Draft"
        OPEN = "OPEN", "Open"
        CLOSED = "CLOSED", "Closed"

    title = models.CharField(max_length=150)
    department = models.CharField(max_length=100)
    description = models.TextField()
    requirements = models.TextField(blank=True)
    employment_type = models.CharField(
        max_length=30, default="Full-time"
    )
    salary_min = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )
    salary_max = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True
    )
    vacancies = models.PositiveIntegerField(default=1)
    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.DRAFT,
    )
    closing_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title


class CandidateApplication(models.Model):
    class Stage(models.TextChoices):
        APPLIED = "APPLIED", "Applied"
        SCREENING = "SCREENING", "Screening"
        INTERVIEW = "INTERVIEW", "Interview"
        OFFERED = "OFFERED", "Offer made"
        HIRED = "HIRED", "Hired"
        REJECTED = "REJECTED", "Rejected"

    job = models.ForeignKey(
        JobOpening,
        on_delete=models.CASCADE,
        related_name="applications",
    )
    full_name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=30, blank=True)
    resume = models.FileField(
        upload_to="recruitment/resumes/",
        blank=True,
    )
    cover_letter = models.TextField(blank=True)
    stage = models.CharField(
        max_length=12,
        choices=Stage.choices,
        default=Stage.APPLIED,
    )
    interview_date = models.DateTimeField(null=True, blank=True)
    hired_employee = models.OneToOneField(
        Employee,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="recruitment_application",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.full_name} - {self.job.title}"


    applicant = models.ForeignKey(
    settings.AUTH_USER_MODEL,
    on_delete=models.SET_NULL,
    null=True,
    blank=True,
    related_name="job_applications",
)