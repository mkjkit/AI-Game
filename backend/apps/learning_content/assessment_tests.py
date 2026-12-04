from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework.test import APITestCase

from .models import (
    Chapter, Course, LearningArea, Topic, Question, PracticeExercise,
    GameActivity, GameQuestion, GameAttempt, GameQuestionResponse,
)


class LearningAssessmentApiTests(APITestCase):
    def setUp(self):
        self.area = LearningArea.objects.create(name="Python", published=True)
        self.course = Course.objects.create(learning_area=self.area, title="Python", published=True)
        self.chapter = Chapter.objects.create(course=self.course, title="Variables", published=True)
        self.topic = Topic.objects.create(chapter=self.chapter, title="Variables", published=True)
        User = get_user_model()
        self.student = User.objects.create_user(username="assessment_student", password="TestPass123!", role="STUDENT")
        self.teacher = User.objects.create_user(username="assessment_teacher", password="TestPass123!", role="TEACHER")
        self.admin = User.objects.create_user(username="assessment_admin", password="TestPass123!", role="SUPER_ADMIN")

    def test_question_answer_key_is_hidden_from_student_and_visible_to_admin(self):
        question = Question.objects.create(
            topic=self.topic, question_text="What is 2 + 3?", question_type="mcq",
            options=[{"value": "4"}, {"value": "5"}], correct_answer={"value": "5"}, published=True,
        )
        url = reverse("learning-question-detail", args=[question.id])
        self.client.force_authenticate(self.student)
        student_response = self.client.get(url)
        self.assertEqual(student_response.status_code, 200)
        self.assertNotIn("correct_answer", student_response.data)
        self.client.force_authenticate(self.admin)
        admin_response = self.client.get(url)
        self.assertEqual(admin_response.status_code, 200)
        self.assertEqual(admin_response.data["correct_answer"], {"value": "5"})

    def test_student_cannot_read_draft_question_or_create_question(self):
        Question.objects.create(topic=self.topic, question_text="Draft?")
        url = reverse("learning-question-list")
        self.client.force_authenticate(self.student)
        self.assertEqual(self.client.get(url).data, [])
        response = self.client.post(url, {"topic": self.topic.id, "question_text": "No"}, format="json")
        self.assertEqual(response.status_code, 403)

    def test_teacher_can_read_published_content_but_cannot_edit(self):
        PracticeExercise.objects.create(topic=self.topic, title="Change a variable", published=True)
        url = reverse("learning-practice-exercise-list")
        self.client.force_authenticate(self.teacher)
        self.assertEqual(self.client.get(url, {"topic": self.topic.id}).status_code, 200)
        response = self.client.post(url, {"topic": self.topic.id, "title": "New"}, format="json")
        self.assertEqual(response.status_code, 403)

    def test_super_admin_can_create_practice_exercise(self):
        self.client.force_authenticate(self.admin)
        response = self.client.post(reverse("learning-practice-exercise-list"), {
            "topic": self.topic.id, "title": "Add two numbers",
            "starter_code": "a = 2\nb = 3\nprint(a + b)",
            "editable_values": [{"name": "a", "value": 2}],
        }, format="json")
        self.assertEqual(response.status_code, 201)

    def test_quiz_can_be_created_and_question_assigned(self):
        question = Question.objects.create(topic=self.topic, question_text="Output?", published=True)
        self.client.force_authenticate(self.admin)
        quiz = self.client.post(reverse("learning-quiz-list"), {
            "topic": self.topic.id, "title": "Variables quiz", "pass_marks": 2,
        }, format="json")
        self.assertEqual(quiz.status_code, 201)
        assignment = self.client.post(reverse("learning-quiz-question-list"), {
            "quiz": quiz.data["id"], "question": question.id, "marks": 3, "order": 1,
        }, format="json")
        self.assertEqual(assignment.status_code, 201)
        detail = self.client.get(reverse("learning-quiz-detail", args=[quiz.data["id"]]))
        self.assertEqual(detail.data["total_marks"], 3)
        self.assertEqual(len(detail.data["quiz_questions"]), 1)

    def test_quiz_rejects_question_from_another_topic(self):
        other_topic = Topic.objects.create(chapter=self.chapter, title="Other", published=True)
        question = Question.objects.create(topic=other_topic, question_text="Other topic question")
        self.client.force_authenticate(self.admin)
        quiz = self.client.post(reverse("learning-quiz-list"), {
            "topic": self.topic.id, "title": "Variables quiz",
        }, format="json")
        response = self.client.post(reverse("learning-quiz-question-list"), {
            "quiz": quiz.data["id"], "question": question.id, "marks": 1,
        }, format="json")
        self.assertEqual(response.status_code, 400)



class GameAttemptApiTests(APITestCase):
    def setUp(self):
        self.area = LearningArea.objects.create(name="Python Programming", published=True)
        self.course = Course.objects.create(learning_area=self.area, title="Python Programming for School Students", published=True)
        self.chapter = Chapter.objects.create(course=self.course, title="Variables", published=True)
        self.topic = Topic.objects.create(chapter=self.chapter, title="Variables", published=True)
        User = get_user_model()
        self.student = User.objects.create_user(username="game_student", password="TestPass123!", role="STUDENT")
        self.other_student = User.objects.create_user(username="other_game_student", password="TestPass123!", role="STUDENT")
        self.teacher = User.objects.create_user(username="game_teacher", password="TestPass123!", role="TEACHER")
        self.game = GameActivity.objects.create(
            topic=self.topic, title="Variable Detective", game_type="mcq",
            game_key="python-chapter-01:variable-detective", published=True,
        )
        self.question = Question.objects.create(
            topic=self.topic, question_text="What is 2 + 3?", question_type="mcq",
            options=[{"value": "4"}, {"value": "5"}],
            correct_answer={"value": "5"}, published=True,
        )
        GameQuestion.objects.create(game=self.game, question=self.question, sequence=1, points=10)

    def test_student_can_filter_game_catalogue_by_chapter_number(self):
        self.client.force_authenticate(self.student)
        response = self.client.get(reverse("learning-game-list"), {"chapter_number": 1})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["game_key"], self.game.game_key)

    def test_student_game_detail_hides_answer_key(self):
        self.client.force_authenticate(self.student)
        response = self.client.get(reverse("learning-game-detail", args=[self.game.id]))
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data["questions"]), 1)
        self.assertNotIn("correct_answer", response.data["questions"][0])
        self.assertNotIn("explanation", response.data["questions"][0])

    def test_student_can_start_and_submit_game_attempt(self):
        self.client.force_authenticate(self.student)
        start = self.client.post(reverse("learning-game-start", args=[self.game.id]), {}, format="json")
        self.assertEqual(start.status_code, 201)
        attempt_id = start.data["attempt_id"]
        submit = self.client.post(
            reverse("submit-game-attempt", args=[attempt_id]),
            {"responses": [{"question_id": self.question.id, "selected_answer": 1}]},
            format="json",
        )
        self.assertEqual(submit.status_code, 200)
        self.assertEqual(submit.data["score"], 10)
        self.assertEqual(submit.data["max_score"], 10)
        self.assertEqual(submit.data["correct_count"], 1)
        self.assertEqual(submit.data["question_results"][0]["is_correct"], True)
        self.assertEqual(submit.data["question_results"][0]["correct_option_index"], 1)
        self.assertEqual(submit.data["question_results"][0]["correct_answer"], "5")
        self.assertEqual(GameAttempt.objects.get(pk=attempt_id).status, GameAttempt.Status.COMPLETED)
        self.assertEqual(GameQuestionResponse.objects.filter(attempt_id=attempt_id).count(), 1)

    def test_student_cannot_submit_another_students_attempt_or_replay(self):
        self.client.force_authenticate(self.student)
        start = self.client.post(reverse("learning-game-start", args=[self.game.id]), {}, format="json")
        attempt_id = start.data["attempt_id"]
        self.client.force_authenticate(self.other_student)
        forbidden = self.client.post(
            reverse("submit-game-attempt", args=[attempt_id]),
            {"responses": []}, format="json",
        )
        self.assertEqual(forbidden.status_code, 404)
        self.client.force_authenticate(self.student)
        first = self.client.post(
            reverse("submit-game-attempt", args=[attempt_id]),
            {"responses": [{"question_id": self.question.id, "selected_answer": 1}]},
            format="json",
        )
        second = self.client.post(
            reverse("submit-game-attempt", args=[attempt_id]),
            {"responses": [{"question_id": self.question.id, "selected_answer": 1}]},
            format="json",
        )
        self.assertEqual(first.status_code, 200)
        self.assertEqual(second.status_code, 400)

    def test_teacher_cannot_start_game_attempt(self):
        self.client.force_authenticate(self.teacher)
        response = self.client.post(reverse("learning-game-start", args=[self.game.id]), {}, format="json")
        self.assertEqual(response.status_code, 403)
