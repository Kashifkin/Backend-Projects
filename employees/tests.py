from datetime import date
from decimal import Decimal

from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Department, Employee

User = get_user_model()


def authenticate(client, user):
    token = RefreshToken.for_user(user).access_token
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")


class EmployeePermissionTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            username="admin_test", password="Strong-Test-Password-482!", role="ADMIN"
        )
        self.hr = User.objects.create_user(
            username="hr_test", password="Strong-Test-Password-482!", role="HR"
        )
        self.employee_user = User.objects.create_user(
            username="employee_test", password="Strong-Test-Password-482!", role="EMPLOYEE"
        )
        self.other_user = User.objects.create_user(
            username="other_test", password="Strong-Test-Password-482!", role="EMPLOYEE"
        )
        self.department = Department.objects.create(name="Engineering")
        self.employee = Employee.objects.create(
            user=self.employee_user, employee_id="EMP-001",
            department=self.department, job_title="Developer",
            phone="03000000000", hire_date=date(2024, 1, 1),
            salary=Decimal("100000.00"),
        )
        self.other_employee = Employee.objects.create(
            user=self.other_user, employee_id="EMP-002",
            department=self.department, job_title="Analyst",
            phone="03111111111", hire_date=date(2024, 2, 1),
            salary=Decimal("80000.00"),
        )

    def test_anonymous_cannot_list(self):
        response = self.client.get("/api/employees/")
        self.assertIn(response.status_code, (401, 403))

    def test_employee_list_is_scoped_to_self(self):
        authenticate(self.client, self.employee_user)
        response = self.client.get("/api/employees/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["id"], self.employee.id)

    def test_employee_cannot_read_another_employee(self):
        authenticate(self.client, self.employee_user)
        response = self.client.get(f"/api/employees/{self.other_employee.id}/")
        self.assertEqual(response.status_code, 404)

    def test_employee_cannot_create_employee(self):
        authenticate(self.client, self.employee_user)
        response = self.client.post("/api/employees/", {}, format="json")
        self.assertIn(response.status_code, (403, 405))

    def test_employee_can_patch_own_phone(self):
        authenticate(self.client, self.employee_user)
        response = self.client.patch(
            f"/api/employees/{self.employee.id}/",
            {"phone": "03222222222"}, format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.employee.refresh_from_db()
        self.assertEqual(self.employee.phone, "03222222222")

    def test_employee_cannot_change_salary(self):
        authenticate(self.client, self.employee_user)
        response = self.client.patch(
            f"/api/employees/{self.employee.id}/",
            {"salary": "1.00"}, format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.employee.refresh_from_db()
        self.assertEqual(self.employee.salary, Decimal("100000.00"))

    def test_hr_cannot_delete_employee(self):
        authenticate(self.client, self.hr)
        response = self.client.delete(f"/api/employees/{self.employee.id}/")
        self.assertIn(response.status_code, (403, 404))
        self.assertTrue(Employee.objects.filter(pk=self.employee.pk).exists())

    def test_admin_can_delete_employee(self):
        authenticate(self.client, self.admin)
        response = self.client.delete(f"/api/employees/{self.employee.id}/")
        self.assertEqual(response.status_code, 204)
        self.assertFalse(Employee.objects.filter(pk=self.employee.pk).exists())
