from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework.test import APITestCase

from .models import Chapter, Course, LearningArea, LearningMaterial, Topic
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
