
from datetime import time

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from employees.models import Attendance, Employee, LeaveRequest


class Command(BaseCommand):
    help = "Mark active employees absent after 10:00 AM on working days."

    ABSENT_AFTER = time(10, 0)

    def handle(self, *args, **options):
        now = timezone.localtime()
        today = now.date()
        current_time = now.time().replace(tzinfo=None)

        # Monday = 0, Sunday = 6.
        if today.weekday() >= 5:
            self.stdout.write("Today is not a working day. No changes made.")
            return

        if current_time < self.ABSENT_AFTER:
            self.stdout.write(
                "It is before 10:00 AM. No absences marked."
            )
            return

        active_employees = Employee.objects.filter(
            status=Employee.Status.ACTIVE
        )

        absent_count = 0
        skipped_count = 0

        for employee in active_employees.iterator():
            # Do not mark employees absent during approved leave.
            on_approved_leave = LeaveRequest.objects.filter(
                employee=employee,
                status=LeaveRequest.Status.APPROVED,
                start_date__lte=today,
                end_date__gte=today,
            ).exists()

            if on_approved_leave:
                skipped_count += 1
                continue

            with transaction.atomic():
                record = Attendance.objects.select_for_update().filter(
                    employee=employee,
                    date=today,
                ).first()

                # Existing check-in means the employee attended.
                if record and record.check_in:
                    continue

                if record is None:
                    Attendance.objects.create(
                        employee=employee,
                        date=today,
                        check_in=None,
                        check_out=None,
                        status=Attendance.Status.ABSENT,
                        notes="Automatically marked absent after 10:00 AM.",
                    )
                    absent_count += 1
                elif record.status != Attendance.Status.ABSENT:
                    record.status = Attendance.Status.ABSENT
                    record.notes = (
                        "Automatically marked absent after 10:00 AM."
                    )
                    record.save(update_fields=["status", "notes"])
                    absent_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Absence check complete. Marked absent: {absent_count}. "
                f"Skipped approved leave: {skipped_count}."
            )
        )
