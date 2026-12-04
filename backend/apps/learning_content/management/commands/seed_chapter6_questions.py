import json
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.learning_content.models import Chapter, Course, LearningArea, Question, Topic


class Command(BaseCommand):
    help = "Import the Chapter 6 textbook practice questions into the published question bank."

    @transaction.atomic
    def handle(self, *args, **options):
        source = Path(settings.BASE_DIR).parent / "docs/python-textbook/chapter-06-strings-lists-and-arrays-in-python/practice.json"
        if not source.is_file():
            raise CommandError(
                f"Cannot find {source}. Ensure the repository docs/python-textbook folder is deployed."
            )

        payload = json.loads(source.read_text(encoding="utf-8"))
        area, _ = LearningArea.objects.update_or_create(
            name="Python Programming",
            defaults={
                "icon": "🐍",
                "description": "Textbook-aligned Python learning for school students.",
                "order": 1,
                "published": True,
                "archived": False,
            },
        )
        course, _ = Course.objects.update_or_create(
            learning_area=area,
            title="Python Programming for School Students",
            defaults={
                "description": "A chapter-wise course based on Python Programming for School Students by Dr. Mahendra Kumar Verma.",
                "target_grade": "",
                "difficulty": Course.Difficulty.BEGINNER,
                "order": 2,
                "published": True,
                "archived": False,
            },
        )
        chapter, _ = Chapter.objects.update_or_create(
            course=course,
            chapter_number=6,
            defaults={
                "title": "Strings, Lists, and Arrays in Python",
                "description": "Learn strings, lists, slicing, tuples, dictionaries and NumPy arrays.",
                "order": 6,
                "published": True,
                "archived": False,
            },
        )
        topic, _ = Topic.objects.update_or_create(
            chapter=chapter,
            title="Strings, Lists, and Arrays in Python",
            defaults={
                "description": "Practice the concepts in Sections 6.1–6.3 of the textbook.",
                "order": 1,
                "published": True,
                "archived": False,
            },
        )

        difficulty_map = {"easy": "beginner", "medium": "basic", "hard": "intermediate"}
        created = updated = 0
        for order, item in enumerate(payload.get("questions", []), start=1):
            source_reference = f"chapter-6:{item['id']}"
            _, was_created = Question.objects.update_or_create(
                topic=topic,
                source_reference=source_reference,
                defaults={
                    "question_text": item["question"],
                    "question_type": Question.QuestionType.MCQ,
                    "code_snippet": item.get("code_snippet", ""),
                    "options": item.get("options", []),
                    "correct_answer": item["answer"],
                    "explanation": item.get("explanation", ""),
                    "difficulty": difficulty_map.get(item.get("difficulty", "easy"), "beginner"),
                    "default_marks": 1,
                    "tags": [item.get("topic", "Chapter 6")],
                    "published": True,
                    "archived": False,
                },
            )
            if was_created:
                created += 1
            else:
                updated += 1

        self.stdout.write(self.style.SUCCESS(
            f"Chapter 6 practice bank ready: {created} created, {updated} updated, "
            f"{len(payload.get('questions', []))} questions available for topic {topic.id}."
        ))
