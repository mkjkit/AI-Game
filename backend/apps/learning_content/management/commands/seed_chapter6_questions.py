import json
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.learning_content.models import Chapter, Course, Question, Topic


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
        course = Course.objects.filter(title="Python Basics", published=True, archived=False).first()
        if not course:
            raise CommandError("Python Basics course not found. Run seed_python_basics first.")

        chapter = Chapter.objects.filter(course=course, chapter_number=6, published=True, archived=False).first()
        if not chapter:
            raise CommandError("Published Chapter 6 not found in Python Basics.")

        topic = Topic.objects.filter(chapter=chapter, published=True, archived=False).order_by("order", "id").first()
        if not topic:
            raise CommandError("Chapter 6 has no published topic. Run seed_python_basics first.")

        difficulty_map = {"easy": "beginner", "medium": "basic", "hard": "intermediate"}
        created = updated = 0
        for order, item in enumerate(payload.get("questions", []), start=1):
            source_reference = f"chapter-6:{item['id']}"
            _, was_created = Question.objects.update_or_create(
                topic=topic,
                source_reference=source_reference,
                defaults={
                    "question_text": item["question"],
                    "question_type": Question.QuestionType.SHORT_ANSWER,
                    "code_snippet": "",
                    "options": [],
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
