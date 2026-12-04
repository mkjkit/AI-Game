import json
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.learning_content.models import GameActivity, GameQuestion, Question


class Command(BaseCommand):
    help = "Import frontend Python game MCQs into Question and GameQuestion."

    def add_arguments(self, parser):
        parser.add_argument("--file", default="apps/learning_content/fixtures/python_game_questions.json")
        parser.add_argument("--dry-run", action="store_true")

    @transaction.atomic
    def handle(self, *args, **options):
        source = Path(options["file"])
        if not source.is_absolute():
            source = Path.cwd() / source
        if not source.exists():
            raise CommandError(
                f"Question export not found: {source}. "
                "Run node scripts/export-python-game-questions.js from frontend first."
            )
        try:
            games_data = json.loads(source.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise CommandError(f"Could not read question export: {exc}") from exc

        created_questions = updated_questions = created_links = updated_links = skipped = 0
        imported_games = 0
        for game_data in games_data:
            chapter_number = game_data["chapter_number"]
            game_key = f'python-ch{chapter_number}-{game_data["id"]}'
            game = GameActivity.objects.filter(game_key=game_key, archived=False).first()
            if not game:
                self.stderr.write(self.style.WARNING(f"{game_key}: game not found; skipped"))
                skipped += 1
                continue
            questions = game_data.get("questions") or []
            if not questions:
                self.stderr.write(self.style.WARNING(f"{game_key}: no questions; skipped"))
                skipped += 1
                continue

            for sequence, item in enumerate(questions, start=1):
                answer_options = item["options"]
                answer = item["answer"]
                if isinstance(answer, int):
                    if answer < 0 or answer >= len(answer_options):
                        raise CommandError(f"{game_key} question {sequence}: answer index out of range")
                    correct_value = answer_options[answer]
                else:
                    if answer not in answer_options:
                        raise CommandError(f'{game_key} question {sequence}: answer "{answer}" is not an option')
                    correct_value = answer

                question, was_created = Question.objects.update_or_create(
                    source_reference=f"python-game:{game_key}:q{sequence}",
                    defaults={
                        "topic": game.topic,
                        "question_text": item["prompt"],
                        "question_type": Question.QuestionType.MCQ,
                        "code_snippet": "",
                        "options": [{"value": option, "label": option} for option in answer_options],
                        "correct_answer": {"value": correct_value},
                        "explanation": item.get("explanation", ""),
                        "difficulty": Question.Difficulty.BEGINNER,
                        "default_marks": 10,
                        "tags": ["python-game", f"chapter-{chapter_number}", game_data.get("skill", "")],
                        "published": True,
                        "archived": False,
                    },
                )
                if was_created:
                    created_questions += 1
                else:
                    updated_questions += 1

                _, link_created = GameQuestion.objects.update_or_create(
                    game=game,
                    question=question,
                    defaults={
                        "sequence": sequence,
                        "points": 10,
                        "configuration": {"hint": item.get("hint", "")},
                        "is_active": True,
                    },
                )
                if link_created:
                    created_links += 1
                else:
                    updated_links += 1
            imported_games += 1

        if options["dry_run"]:
            transaction.set_rollback(True)
            self.stdout.write(self.style.WARNING("Dry run: all database changes rolled back."))
        self.stdout.write(self.style.SUCCESS(
            f"Game question import: {imported_games} games; {created_questions} questions created, "
            f"{updated_questions} updated; {created_links} links created, {updated_links} updated; "
            f"{skipped} games skipped."
        ))
