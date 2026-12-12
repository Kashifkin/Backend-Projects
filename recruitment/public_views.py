
from datetime import date
from pathlib import Path

from django.core.validators import validate_email
from django.core.exceptions import ValidationError

from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import JobOpening, CandidateApplication


class PublicJobListView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        today = date.today()

        jobs = JobOpening.objects.filter(
            status=JobOpening.Status.OPEN
        ).filter(
            models_q_opening_date(today)
        ).order_by("-created_at")

        data = [
            {
                "id": job.id,
                "title": job.title,
                "department": job.department,
                "description": job.description,
                "requirements": job.requirements,
                "employment_type": job.employment_type,
                "salary_min": job.salary_min,
                "salary_max": job.salary_max,
                "vacancies": job.vacancies,
                "closing_date": job.closing_date,
            }
            for job in jobs
        ]

        return Response(data)


def models_q_opening_date(today):
    from django.db.models import Q

    return Q(closing_date__isnull=True) | Q(closing_date__gte=today)


class PublicJobApplicationView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request):
        user = request.user

        job_id = request.data.get("job")
        phone = str(request.data.get("phone", "")).strip()
        cover_letter = str(request.data.get("cover_letter", "")).strip()
        resume = request.FILES.get("resume")

        full_name = " ".join(
            part for part in [
                getattr(user, "first_name", ""),
                getattr(user, "last_name", ""),
            ] if part
        ).strip()

        email = str(getattr(user, "email", "") or "").strip()

        if not full_name:
            full_name = str(request.data.get("full_name", "")).strip()

        if not email:
            email = str(request.data.get("email", "")).strip()

        if not job_id:
            return Response(
                {"job": "Please select a job."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not full_name:
            return Response(
                {"full_name": "Your name is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not email:
            return Response(
                {"email": "An email address is required on your account."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            validate_email(email)
        except ValidationError:
            return Response(
                {"email": "Enter a valid email address."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if len(phone) > 30:
            return Response(
                {"phone": "Phone number must be 30 characters or fewer."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if resume:
            extension = Path(resume.name).suffix.lower()

            if extension not in {".pdf", ".doc", ".docx"}:
                return Response(
                    {"resume": "Upload a PDF, DOC, or DOCX file."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if resume.size > 5 * 1024 * 1024:
                return Response(
                    {"resume": "Resume must be 5 MB or smaller."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        try:
            job = JobOpening.objects.get(
                pk=job_id,
                status=JobOpening.Status.OPEN,
            )
        except (JobOpening.DoesNotExist, ValueError, TypeError):
            return Response(
                {"job": "This job is unavailable."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if job.closing_date and job.closing_date < date.today():
            return Response(
                {"job": "The application deadline has passed."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        application = CandidateApplication.objects.create(
            applicant=user,
            job=job,
            full_name=full_name,
            email=email,
            phone=phone,
            cover_letter=cover_letter,
            resume=resume,
            stage=CandidateApplication.Stage.APPLIED,
        )

        return Response(
            {
                "message": "Your application was submitted successfully.",
                "application_id": application.id,
                "job_title": job.title,
            },
            status=status.HTTP_201_CREATED,
        )
