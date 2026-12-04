import json
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.learning_content.models import Chapter, Course, LearningArea, Question, Topic


class Command(BaseCommand):
    help = "Import Chapter 14 Error and Exception Handling multiple-choice practice questions."

    @transaction.atomic
    def handle(self, *args, **options):
        source = Path(settings.BASE_DIR).parent / "docs/python-textbook/chapter-14-error-exception-handling/practice.json"
        if not source.is_file():
            raise CommandError(f"Cannot find Chapter 14 question bank: {source}")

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
                "description": "A chapter-wise Python programming course for school students.",
                "target_grade": "",
                "difficulty": Course.Difficulty.BEGINNER,
                "order": 2,
                "published": True,
                "archived": False,
            },
        )
        chapter, _ = Chapter.objects.update_or_create(
            course=course,
            chapter_number=14,
            defaults={
                "title": "Error and Exception Handling",
                "description": "Recognise common Python errors and handle exceptions using try, except, else and finally.",
                "order": 14,
                "published": True,
                "archived": False,
            },
        )
        topic, _ = Topic.objects.update_or_create(
            chapter=chapter,
            title="Error and Exception Handling",
            defaults={
                "description": "Practice the concepts covered in Chapter 14: Error and Exception Handling.",
                "order": 1,
                "published": True,
                "archived": False,
            },
        )

        difficulty_map = {"easy": "beginner", "medium": "basic", "hard": "intermediate"}
        created = updated = 0
        for item in payload.get("questions", []):
            source_reference = f"chapter-14:{item['id']}"
            _, was_created = Question.objects.update_or_create(
                topic=topic,
                source_reference=source_reference,
                defaults={
                    "question_text": item["question"],
                    "question_type": Question.QuestionType.MCQ,
                    "code_snippet": item.get("code_snippet", ""),
                    "options": item.get("options", []),
                    "correct_answer": str(item["answer"]),
                    "explanation": item.get("explanation", ""),
                    "difficulty": difficulty_map.get(item.get("difficulty", "easy"), "beginner"),
                    "default_marks": 1,
                    "tags": [item.get("topic", "Chapter 14")],
                    "published": True,
                    "archived": False,
                },
            )
            if was_created:
                created += 1
            else:
                updated += 1

        total = len(payload.get("questions", []))
        self.stdout.write(self.style.SUCCESS(
            f"Chapter 14 practice bank ready: {created} created, {updated} updated, "
            f"{total} questions available for topic {topic.id}."
        ))
