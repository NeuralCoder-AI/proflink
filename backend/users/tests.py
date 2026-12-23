from datetime import timedelta
from decimal import Decimal
from io import BytesIO

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.utils import timezone
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from courses.models import Category, Chapter, Course, Lesson
from enrollments.models import Enrollment
from payments.models import Coupon, Transaction
from users.models import EmailVerificationCode, User


class ProflinkProductionSuiteTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(
            email="admin-test@proflink.io",
            password="AdminPassword123!",
            first_name="Admin",
            last_name="Proflink",
        )
        self.teacher = User.objects.create_user(
            email="teacher-test@proflink.io",
            password="TeacherPassword123!",
            first_name="Marc",
            last_name="Prof",
            role=User.Role.TEACHER,
            is_verified_teacher=True,
        )
        self.student = User.objects.create_user(
            email="student-test@proflink.io",
            password="StudentPassword123!",
            first_name="Camille",
            last_name="Eleve",
            role=User.Role.STUDENT,
        )
        self.category = Category.objects.create(
            name="Développement & IA", slug="dev-ia"
        )
        self.coupon = Coupon.objects.create(
            code="PROD25",
            discount_percent=25,
            valid_until=timezone.now() + timedelta(days=30),
            max_uses=50,
            is_active=True,
        )

    def _login(self, email: str, password: str):
        res = self.client.post(
            "/api/auth/login/",
            {"email": email, "password": password},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        return res.data["access"], res.data["refresh"]

    def _auth_header(self, token: str):
        return {"HTTP_AUTHORIZATION": f"Bearer {token}"}

    def test_jwt_login_refresh_and_logout_blacklist(self):
        access, refresh = self._login("student-test@proflink.io", "StudentPassword123!")

        me_res = self.client.get("/api/auth/me/", **self._auth_header(access))
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data["email"], "student-test@proflink.io")

        # Logout blacklists the refresh token
        logout_res = self.client.post(
            "/api/auth/logout/",
            {"refresh": refresh},
            format="json",
            **self._auth_header(access),
        )
        self.assertEqual(logout_res.status_code, status.HTTP_200_OK)

        # Attempting to reuse blacklisted refresh token MUST fail with 401
        refresh_res = self.client.post(
            "/api/auth/refresh/", {"refresh": refresh}, format="json"
        )
        self.assertEqual(refresh_res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_role_based_access_control(self):
        student_token, _ = self._login("student-test@proflink.io", "StudentPassword123!")
        teacher_token, _ = self._login("teacher-test@proflink.io", "TeacherPassword123!")

        # Student cannot access teacher or admin dashboards
        self.assertEqual(
            self.client.get(
                "/api/teacher/dashboard/", **self._auth_header(student_token)
            ).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.client.get(
                "/api/admin/dashboard/", **self._auth_header(student_token)
            ).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        # Teacher cannot access admin dashboard
        self.assertEqual(
            self.client.get(
                "/api/admin/dashboard/", **self._auth_header(teacher_token)
            ).status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_course_moderation_and_multipart_upload_validation(self):
        teacher_token, _ = self._login("teacher-test@proflink.io", "TeacherPassword123!")
        admin_token, _ = self._login("admin-test@proflink.io", "AdminPassword123!")

        # Valid PNG thumbnail
        buf = BytesIO()
        Image.new("RGB", (64, 64), color=(8, 22, 58)).save(buf, format="PNG")
        valid_img = SimpleUploadedFile(
            "thumb.png", buf.getvalue(), content_type="image/png"
        )

        create_res = self.client.post(
            "/api/teacher/courses/",
            {
                "title": "Cours Django Production",
                "subtitle": "API REST sécurisée",
                "description": "Description complète",
                "category": self.category.id,
                "level": "INTERMEDIATE",
                "language": "FR",
                "format": "RECORDED",
                "price": "100.00",
                "status": "DRAFT",
                "thumbnail": valid_img,
            },
            format="multipart",
            **self._auth_header(teacher_token),
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        course_id = create_res.data["id"]

        # Not visible in public catalog while DRAFT
        self.assertEqual(len(self.client.get("/api/courses/").data), 0)

        # Submit for admin moderation
        sub_res = self.client.post(
            f"/api/teacher/courses/{course_id}/submit/",
            **self._auth_header(teacher_token),
        )
        self.assertEqual(sub_res.status_code, status.HTTP_200_OK)
        self.assertEqual(sub_res.data["status"], "pending")

        # Admin approves -> immediately visible in public catalog
        mod_res = self.client.post(
            f"/api/admin/courses/{course_id}/moderate/",
            {"status": "PUBLISHED"},
            format="json",
            **self._auth_header(admin_token),
        )
        self.assertEqual(mod_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(self.client.get("/api/courses/").data), 1)

        # Reject invalid fake PDF upload
        ch = Chapter.objects.create(course_id=int(course_id), title="Ch 1", order=1)
        bad_pdf = SimpleUploadedFile(
            "evil.pdf", b"not-a-real-pdf", content_type="application/pdf"
        )
        bad_res = self.client.post(
            f"/api/teacher/chapters/{ch.id}/lessons/",
            {"title": "Bad PDF", "lesson_type": "pdf", "pdf_file": bad_pdf},
            format="multipart",
            **self._auth_header(teacher_token),
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

    @override_settings(PAYMENT_SANDBOX_MODE=True)
    def test_checkout_coupon_progression_and_certificate(self):
        course = Course.objects.create(
            teacher=self.teacher,
            category=self.category,
            title="Masterclass PostgreSQL",
            description="Cours complet",
            price=Decimal("100.00"),
            status=Course.Status.PUBLISHED,
        )
        ch = Chapter.objects.create(course=course, title="Module 1", order=1)
        l1 = Lesson.objects.create(
            chapter=ch,
            title="Intro gratuite",
            order=1,
            video_url="https://example.com/free.mp4",
            is_free_preview=True,
        )
        l2 = Lesson.objects.create(
            chapter=ch,
            title="Leçon payante",
            order=2,
            video_url="https://example.com/paid.mp4",
            is_free_preview=False,
        )

        # Anonymous cannot see paid lesson videoUrl
        anon_detail = self.client.get(f"/api/courses/{course.slug}/").data
        anon_lessons = anon_detail["chapters"][0]["lessons"]
        self.assertEqual(anon_lessons[0]["videoUrl"], "https://example.com/free.mp4")
        self.assertEqual(anon_lessons[1]["videoUrl"], "")

        student_token, _ = self._login("student-test@proflink.io", "StudentPassword123!")

        # Validate coupon PROD25 -> 75.00 EUR
        val_res = self.client.post(
            "/api/checkout/validate-coupon/",
            {"code": "PROD25", "course_slug": course.slug},
            format="json",
        )
        self.assertEqual(val_res.status_code, status.HTTP_200_OK)
        self.assertEqual(val_res.data["finalAmount"], 75.0)

        # Create Stripe sandbox session & confirm
        sess = self.client.post(
            "/api/checkout/stripe/create-session/",
            {"course_slug": course.slug, "coupon_code": "PROD25", "currency": "EUR"},
            format="json",
            **self._auth_header(student_token),
        )
        self.assertEqual(sess.status_code, status.HTTP_201_CREATED)
        self.assertEqual(sess.data["finalAmount"], 75.0)

        conf = self.client.post(
            "/api/checkout/confirm/",
            {"transaction_id": sess.data["transaction"]["id"]},
            format="json",
            **self._auth_header(student_token),
        )
        self.assertEqual(conf.status_code, status.HTTP_200_OK)
        txn = Transaction.objects.get(pk=sess.data["transaction"]["id"])
        self.assertEqual(txn.status, Transaction.Status.COMPLETED)
        self.assertEqual(txn.amount_paid, Decimal("75.00"))
        self.assertEqual(txn.platform_fee, Decimal("11.25"))
        self.assertEqual(txn.teacher_net_amount, Decimal("63.75"))

        # Complete both lessons -> 100% -> UUID certificate generated & verifiable
        self.client.post(
            f"/api/student/lessons/{l1.id}/complete/",
            {"is_completed": True},
            format="json",
            **self._auth_header(student_token),
        )
        p2 = self.client.post(
            f"/api/student/lessons/{l2.id}/complete/",
            {"is_completed": True},
            format="json",
            **self._auth_header(student_token),
        )
        self.assertEqual(p2.status_code, status.HTTP_200_OK)
        self.assertEqual(p2.data["progressPercentage"], 100)
        cert_code = p2.data["enrollment"]["certificateCode"]
        self.assertIsNotNone(cert_code)

        verify = self.client.get(f"/api/certificates/{cert_code}/verify/")
        self.assertEqual(verify.status_code, status.HTTP_200_OK)
        self.assertTrue(verify.data["valid"])
        self.assertEqual(verify.data["studentName"], "Camille Eleve")

    @override_settings(PAYMENT_SANDBOX_MODE=False, STRIPE_SECRET_KEY="", STRIPE_WEBHOOK_SECRET="")
    def test_production_blocks_direct_client_confirm_bypass(self):
        course = Course.objects.create(
            teacher=self.teacher,
            category=self.category,
            title="Cours Payant Prod",
            description="Cours payant",
            price=Decimal("120.00"),
            status=Course.Status.PUBLISHED,
        )
        txn = Transaction.objects.create(
            student=self.student,
            course=course,
            amount_paid=Decimal("120.00"),
            currency="EUR",
            payment_provider=Transaction.Provider.STRIPE,
            status=Transaction.Status.PENDING,
        )
        student_token, _ = self._login("student-test@proflink.io", "StudentPassword123!")
        bypass_res = self.client.post(
            "/api/checkout/confirm/",
            {"transaction_id": txn.id},
            format="json",
            **self._auth_header(student_token),
        )
        self.assertEqual(bypass_res.status_code, status.HTTP_403_FORBIDDEN)
        self.assertFalse(
            Enrollment.objects.filter(student=self.student, course=course).exists()
        )

    def test_manual_registration_requires_6_digit_otp_verification(self):
        reg_res = self.client.post(
            "/api/auth/register/",
            {
                "first_name": "Aissata",
                "last_name": "Traore",
                "email": "aissata@example.com",
                "password": "StrongPassword123!",
                "role": "STUDENT",
                "country": "Sénégal",
                "city": "Dakar",
                "phone_number": "+221 77 123 45 67",
                "learning_goal": "Devenir Développeur Full-Stack",
                "preferred_language": "FR",
                "preferred_currency": "EUR",
            },
            format="json",
        )
        self.assertEqual(reg_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(reg_res.data["requiresVerification"])

        # Login before OTP verification MUST fail
        login_before = self.client.post(
            "/api/auth/login/",
            {"email": "aissata@example.com", "password": "StrongPassword123!"},
            format="json",
        )
        self.assertEqual(login_before.status_code, status.HTTP_400_BAD_REQUEST)

        # Wrong OTP fails
        otp_obj = EmailVerificationCode.objects.get(user__email="aissata@example.com", is_used=False)
        self.assertEqual(len(otp_obj.code), 6)
        bad_otp = "000000" if otp_obj.code != "000000" else "999999"
        wrong_res = self.client.post(
            "/api/auth/verify-email/",
            {"email": "aissata@example.com", "code": bad_otp},
            format="json",
        )
        self.assertEqual(wrong_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Correct 6-digit OTP verifies email and returns JWT
        ok_res = self.client.post(
            "/api/auth/verify-email/",
            {"email": "aissata@example.com", "code": otp_obj.code},
            format="json",
        )
        self.assertEqual(ok_res.status_code, status.HTTP_200_OK)
        self.assertIn("access", ok_res.data)
        self.assertEqual(ok_res.data["user"]["city"], "Dakar")
        self.assertEqual(ok_res.data["user"]["phoneNumber"], "+221 77 123 45 67")
        self.assertTrue(ok_res.data["user"]["isEmailVerified"])
