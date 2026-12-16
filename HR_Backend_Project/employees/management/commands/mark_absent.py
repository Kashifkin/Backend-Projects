
from django.core.management.base import BaseCommand
from django.core.management import call_command


class Command(BaseCommand):
    help = "Mark employees absent after 10 AM on working days."

    def handle(self, *args, **options):
        from datetime import time

        from django.db import transaction
        from django.utils import timezone

        from employees.models import Attendance, Employee, LeaveRequest

        now = timezone.localtime()
        today = now.date()

        if today.weekday() >= 5:
            self.stdout.write("Weekend: no absences marked.")
            return

        if now.time().replace(tzinfo=None) < time(10, 0):
            self.stdout.write("Before 10 AM: no absences marked.")
            return

        count = 0

        employees = Employee.objects.filter(status=Employee.Status.ACTIVE)

        for employee in employees.iterator():
            on_leave = LeaveRequest.objects.filter(
                employee=employee,
                status=LeaveRequest.Status.APPROVED,
                start_date__lte=today,
                end_date__gte=today,
            ).exists()

            if on_leave:
                continue

            with transaction.atomic():
                record = Attendance.objects.filter(
                    employee=employee, date=today
                ).first()

                if record and record.check_in:
                    continue

                if record is None:
                    Attendance.objects.create(
                        employee=employee,
                        date=today,
                        status=Attendance.Status.ABSENT,
                        notes="Automatically marked absent after 10:00 AM.",
                    )
                    count += 1
                elif record.status != Attendance.Status.ABSENT:
                    record.status = Attendance.Status.ABSENT
                    record.notes = "Automatically marked absent after 10:00 AM."
                    record.save(update_fields=["status", "notes"])
                    count += 1

        self.stdout.write(self.style.SUCCESS(
            f"Absence check complete. Marked absent: {count}"
        ))
