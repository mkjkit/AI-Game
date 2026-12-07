from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework.test import APITestCase

from .models import Chapter, Course, GameActivity, GameAttempt, LearningArea, LearningMaterial, Topic
from apps.schools.models import AcademicSession, ClassSection, School, SchoolClass, StudentEnrollment
from .serializers import LearningMaterialSerializer


class LearningContentBlockApiTests(APITestCase):
    def setUp(self):
        self.area = LearningArea.objects.create(name="Test Python", published=True)
        self.course = Course.objects.create(
            learning_area=self.area,
            title="Test course",
            target_grade="6",
            published=True,
        )
        self.chapter = Chapter.objects.create(course=self.course, title="Chapter 1", published=True)
        self.topic = Topic.objects.create(chapter=self.chapter, title="Topic 1", published=True)
        User = get_user_model()
        self.student = User.objects.create_user(
            username="content_student",
            password="StudentPass123!",
            role="STUDENT",
        )
        self.admin = User.objects.create_user(
            username="content_admin",
            password="AdminPass123!",
            role="SUPER_ADMIN",
        )
        self.list_url = reverse("learning-material-list")

    def test_student_can_read_published_blocks_only(self):
        published = LearningMaterial.objects.create(
            topic=self.topic,
            title="Published explanation",
            material_type=LearningMaterial.Kind.EXPLANATION,
            content="A published block.",
            published=True,
        )
        LearningMaterial.objects.create(
            topic=self.topic,
            title="Draft explanation",
            material_type=LearningMaterial.Kind.EXPLANATION,
            content="A draft block.",
        )

        self.client.force_authenticate(self.student)
        response = self.client.get(self.list_url, {"topic": self.topic.id})

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["id"] for item in response.data], [published.id])

    def test_super_admin_can_create_configured_code_block(self):
        self.client.force_authenticate(self.admin)
        response = self.client.post(self.list_url, {
            "topic": self.topic.id,
            "title": "Add two numbers",
            "material_type": LearningMaterial.Kind.CODE_EXAMPLE,
            "content": "The program adds two values.",
            "code": "print(2 + 3)",
            "configuration": {"language": "python"},
            "difficulty": LearningMaterial.Difficulty.BASIC,
            "published": False,
        }, format="json")

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["code"], "print(2 + 3)")
        self.assertEqual(response.data["configuration"], {"language": "python"})
        self.assertFalse(response.data["published"])

    def test_configuration_must_be_a_json_object(self):
        serializer = LearningMaterialSerializer(data={
            "topic": self.topic.id,
            "title": "Bad configuration",
            "material_type": LearningMaterial.Kind.SIMULATION,
            "configuration": ["not", "an", "object"],
        })

        self.assertFalse(serializer.is_valid())
        self.assertIn("configuration", serializer.errors)

class SchoolScopedStudentApiTests(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.student = User.objects.create_user(
            username="multi_school_student",
            password="StudentPass123!",
            role="STUDENT",
        )
        self.school_one, self.enrollment_one = self._create_school_enrollment(
            "School One", "one@example.test"
        )
        self.school_two, self.enrollment_two = self._create_school_enrollment(
            "School Two", "two@example.test"
        )

        area = LearningArea.objects.create(
            name="School Scope Test Area",
            published=True,
        )
        course = Course.objects.create(
            learning_area=area,
            title="School Scope Test Course",
            target_grade="9",
            published=True,
        )
        chapter = Chapter.objects.create(
            course=course,
            title="School Scope Chapter",
            chapter_number=1,
            published=True,
        )
        topic = Topic.objects.create(
            chapter=chapter,
            title="School Scope Topic",
            published=True,
        )
        self.game = GameActivity.objects.create(
            topic=topic,
            title="School Scope Game",
            game_type="mcq",
            game_key="school-scope-test-game",
            published=True,
        )
        self.attempt_one = GameAttempt.objects.create(
            student=self.student,
            game=self.game,
            school=self.school_one,
            academic_session=self.enrollment_one.academic_session,
            school_class=self.enrollment_one.school_class,
            section=self.enrollment_one.section,
            attempt_number=1,
        )
        self.attempt_two = GameAttempt.objects.create(
            student=self.student,
            game=self.game,
            school=self.school_two,
            academic_session=self.enrollment_two.academic_session,
            school_class=self.enrollment_two.school_class,
            section=self.enrollment_two.section,
            attempt_number=2,
        )
        self.client.force_authenticate(self.student)

    def _create_school_enrollment(self, name, email):
        school = School.objects.create(
            name=name,
            email=email,
            phone="9876543210",
            city="Patna",
            state="Bihar",
            postal_code="800001",
            status=School.Status.APPROVED,
        )
        session = AcademicSession.objects.create(
            school=school,
            name="2026-27",
            start_date="2026-04-01",
            end_date="2027-03-31",
            is_active=True,
        )
        school_class = SchoolClass.objects.create(
            school=school,
            academic_session=session,
            grade_level=9,
            name="Class 9",
        )
        section = ClassSection.objects.create(
            school_class=school_class,
            name="A",
        )
        enrollment = StudentEnrollment.objects.create(
            school=school,
            student=self.student,
            academic_session=session,
            school_class=school_class,
            section=section,
            admission_id=f"ADM-{school.name.replace(' ', '').upper()}",
            status=StudentEnrollment.Status.ACTIVE,
        )
        return school, enrollment

    def test_game_history_requires_school_when_student_has_multiple_schools(self):
        url = reverse("my-game-attempts")

        response = self.client.get(url)
        self.assertEqual(response.status_code, 400)
        self.assertIn("school_id", response.data)

        response = self.client.get(url, {"school_id": self.school_one.school_id})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["id"], self.attempt_one.id)
        self.assertEqual(response.data[0]["school_id"], self.school_one.school_id)

    def test_learning_dashboard_requires_school_when_student_has_multiple_schools(self):
        url = reverse("student-learning-dashboard")

        response = self.client.get(url)
        self.assertEqual(response.status_code, 400)
        self.assertIn("school_id", response.data)

        response = self.client.get(
            url,
            {"school_id": self.school_two.school_id},
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["school_id"], self.school_two.school_id)
        self.assertEqual(response.data["grade"], 9)

