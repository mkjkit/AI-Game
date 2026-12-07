from django.db import models


class OrderedContentModel(models.Model):
    description = models.TextField(blank=True)
    order = models.PositiveIntegerField(default=0)
    published = models.BooleanField(default=False, db_index=True)
    archived = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class LearningArea(OrderedContentModel):
    name = models.CharField(max_length=120, unique=True)
    icon = models.CharField(max_length=32, blank=True, default="📚")

    class Meta:
        ordering = ["order", "name"]

    def __str__(self):
        return self.name


class Course(OrderedContentModel):
    class Difficulty(models.TextChoices):
        BEGINNER = "Beginner", "Beginner"
        INTERMEDIATE = "Intermediate", "Intermediate"
        ADVANCED = "Advanced", "Advanced"

    learning_area = models.ForeignKey(LearningArea, on_delete=models.CASCADE, related_name="courses")
    title = models.CharField(max_length=180)
    target_grade = models.CharField(max_length=40, blank=True)
    difficulty = models.CharField(max_length=20, choices=Difficulty.choices, default=Difficulty.BEGINNER)

    class Meta:
        ordering = ["order", "title"]
        constraints = [models.UniqueConstraint(fields=["learning_area", "title"], name="unique_course_title_per_area")]

    def __str__(self):
        return self.title


class Chapter(OrderedContentModel):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="chapters")
    title = models.CharField(max_length=180)
    chapter_number = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["order", "chapter_number", "title"]
        constraints = [models.UniqueConstraint(fields=["course", "chapter_number"], name="unique_chapter_number_per_course")]

    def __str__(self):
        return f"{self.chapter_number}. {self.title}"


class Topic(OrderedContentModel):
    chapter = models.ForeignKey(Chapter, on_delete=models.CASCADE, related_name="topics")
    title = models.CharField(max_length=180)

    class Meta:
        ordering = ["order", "title"]
        constraints = [models.UniqueConstraint(fields=["chapter", "title"], name="unique_topic_title_per_chapter")]

    def __str__(self):
        return self.title


class LearningMaterial(models.Model):
    class Kind(models.TextChoices):
        INTRODUCTION = "introduction", "Introduction"
        EXPLANATION = "explanation", "Explanation"
        MATH_LOGIC = "math_logic", "Mathematics / logic"
        SYNTAX_OPERATORS = "syntax_operators", "Syntax and operators"
        TEXT = "text", "Text explanation"
        KEY_POINTS = "key_points", "Key points"
        SYNTAX = "syntax", "Syntax"
        CODE_EXAMPLE = "code_example", "Code example"
        EXPECTED_OUTPUT = "expected_output", "Expected output"
        IMAGE = "image", "Image"
        DIAGRAM_IMAGE = "diagram_image", "Diagram or image"
        TABLE = "table", "Table"
        VIDEO = "video", "Video"
        NOTE = "note", "Important note"
        COMMON_MISTAKES = "common_mistakes", "Common mistakes"
        REAL_LIFE = "real_life", "Real-life applications"
        ACTIVITY = "activity", "Practice activity"
        SIMULATION = "simulation", "Simulation"
        PRACTICE_QUESTION = "practice_question", "Practice question"
        MATH_PROBLEM = "math_problem", "Mathematical problem"
        GAME = "game", "Game"
        FLASHCARD = "flashcard", "Flashcard"
        QUIZ = "quiz", "Quiz"
        LEARNING_OUTCOME = "learning_outcome", "Learning outcome"

    class Difficulty(models.TextChoices):
        BEGINNER = "beginner", "Beginner"
        BASIC = "basic", "Basic"
        INTERMEDIATE = "intermediate", "Intermediate"
        ADVANCED = "advanced", "Advanced"

    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name="materials")
    title = models.CharField(max_length=180)
    material_type = models.CharField(max_length=32, choices=Kind.choices, default=Kind.TEXT)
    content = models.JSONField(default=dict, blank=True)
    code = models.TextField(blank=True)
    configuration = models.JSONField(default=dict, blank=True)
    difficulty = models.CharField(max_length=20, choices=Difficulty.choices, default=Difficulty.BEGINNER)
    order = models.PositiveIntegerField(default=0)
    published = models.BooleanField(default=False, db_index=True)
    archived = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return f"{self.topic}: {self.title}"



class Question(models.Model):
    """Reusable question bank item; answer keys are never exposed to learners."""
    class QuestionType(models.TextChoices):
        MCQ = "mcq", "Multiple choice"
        MULTI_SELECT = "multi_select", "Multiple select"
        TRUE_FALSE = "true_false", "True / false"
        FILL_BLANK = "fill_blank", "Fill in the blank"
        PREDICT_OUTPUT = "predict_output", "Predict code output"
        FIND_ERROR = "find_error", "Find the error"
        SHORT_ANSWER = "short_answer", "Short answer"

    class Difficulty(models.TextChoices):
        BEGINNER = "beginner", "Beginner"
        BASIC = "basic", "Basic"
        INTERMEDIATE = "intermediate", "Intermediate"
        ADVANCED = "advanced", "Advanced"

    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name="questions")
    question_text = models.TextField()
    question_type = models.CharField(max_length=24, choices=QuestionType.choices, default=QuestionType.MCQ)
    code_snippet = models.TextField(blank=True)
    options = models.JSONField(default=list, blank=True)
    correct_answer = models.JSONField(default=dict, blank=True)
    explanation = models.TextField(blank=True)
    difficulty = models.CharField(max_length=20, choices=Difficulty.choices, default=Difficulty.BEGINNER)
    default_marks = models.PositiveSmallIntegerField(default=1)
    tags = models.JSONField(default=list, blank=True)
    source_reference = models.CharField(max_length=255, blank=True)
    published = models.BooleanField(default=False, db_index=True)
    archived = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["topic_id", "difficulty", "id"]
        indexes = [models.Index(fields=["topic", "published", "archived"], name="learning_qu_topic__5d6a18_idx")]

    def __str__(self):
        return self.question_text[:80]


class Quiz(models.Model):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name="quizzes")
    title = models.CharField(max_length=180)
    instructions = models.TextField(blank=True)
    time_limit_minutes = models.PositiveSmallIntegerField(null=True, blank=True)
    pass_marks = models.PositiveIntegerField(default=0)
    randomize_questions = models.BooleanField(default=False)
    published = models.BooleanField(default=False, db_index=True)
    archived = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["id"]
        indexes = [models.Index(fields=["topic", "published", "archived"], name="learning_qu_topic__7d6e91_idx")]

    @property
    def total_marks(self):
        return sum(item.marks for item in self.quiz_questions.all())

    def __str__(self):
        return self.title


class QuizQuestion(models.Model):
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name="quiz_questions")
    question = models.ForeignKey(Question, on_delete=models.PROTECT, related_name="quiz_assignments")
    order = models.PositiveIntegerField(default=0)
    marks = models.PositiveSmallIntegerField(default=1)

    class Meta:
        ordering = ["order", "id"]
        constraints = [
            models.UniqueConstraint(fields=["quiz", "question"], name="unique_question_per_quiz"),
        ]

    def __str__(self):
        return f"{self.quiz}: {self.question_id}"


class PracticeExercise(models.Model):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name="practice_exercises")
    title = models.CharField(max_length=180)
    instructions = models.TextField(blank=True)
    starter_code = models.TextField(blank=True)
    editable_values = models.JSONField(default=list, blank=True)
    expected_output = models.TextField(blank=True)
    test_cases = models.JSONField(default=list, blank=True)
    difficulty = models.CharField(max_length=20, choices=LearningMaterial.Difficulty.choices, default=LearningMaterial.Difficulty.BEGINNER)
    order = models.PositiveIntegerField(default=0)
    published = models.BooleanField(default=False, db_index=True)
    archived = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.title


class CodeLabExercise(models.Model):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name="code_lab_exercises")
    title = models.CharField(max_length=180)
    instructions = models.TextField(blank=True)
    starter_code = models.TextField(blank=True)
    allow_save = models.BooleanField(default=True)
    order = models.PositiveIntegerField(default=0)
    published = models.BooleanField(default=False, db_index=True)
    archived = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.title


class Flashcard(models.Model):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name="flashcards")
    question = models.TextField()
    answer = models.TextField()
    hint = models.TextField(blank=True)
    order = models.PositiveIntegerField(default=0)
    published = models.BooleanField(default=False, db_index=True)
    archived = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.question[:80]


class GameActivity(models.Model):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name="games")
    title = models.CharField(max_length=180)
    description = models.TextField(blank=True)
    game_type = models.CharField(max_length=60)
    game_key = models.CharField(max_length=180, unique=True, null=True, blank=True)
    version = models.PositiveSmallIntegerField(default=1)
    configuration = models.JSONField(default=dict, blank=True)
    order = models.PositiveIntegerField(default=0)
    published = models.BooleanField(default=False, db_index=True)
    archived = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.title


class CodingChallenge(models.Model):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, related_name="coding_challenges")
    title = models.CharField(max_length=180)
    problem_statement = models.TextField()
    input_description = models.TextField(blank=True)
    output_description = models.TextField(blank=True)
    starter_code = models.TextField(blank=True)
    hints = models.JSONField(default=list, blank=True)
    test_cases = models.JSONField(default=list, blank=True)
    difficulty = models.CharField(max_length=20, choices=LearningMaterial.Difficulty.choices, default=LearningMaterial.Difficulty.BEGINNER)
    order = models.PositiveIntegerField(default=0)
    published = models.BooleanField(default=False, db_index=True)
    archived = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return self.title


class GameQuestion(models.Model):
    """Connects a reusable question-bank item to a game."""
    game = models.ForeignKey(
        GameActivity,
        on_delete=models.CASCADE,
        related_name="game_questions",
    )
    question = models.ForeignKey(
        Question,
        on_delete=models.PROTECT,
        related_name="game_assignments",
    )
    sequence = models.PositiveIntegerField(default=0)
    points = models.PositiveSmallIntegerField(default=1)
    configuration = models.JSONField(default=dict, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["sequence", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["game", "question"],
                name="unique_question_per_game",
            ),
            models.UniqueConstraint(
                fields=["game", "sequence"],
                name="unique_game_question_sequence",
            ),
        ]

    def __str__(self):
        return f"{self.game}: {self.question_id}"


class GameAttempt(models.Model):
    """Server-authoritative record of one learner's attempt at a game."""

    class Status(models.TextChoices):
        IN_PROGRESS = "in_progress", "In progress"
        COMPLETED = "completed", "Completed"
        ABANDONED = "abandoned", "Abandoned"

    student = models.ForeignKey(
        "accounts.User",
        on_delete=models.PROTECT,
        related_name="game_attempts",
    )
    # Capture the tenant and class context when the learner starts the attempt.
    school = models.ForeignKey("schools.School", on_delete=models.SET_NULL, null=True, blank=True, related_name="game_attempts", db_index=True)
    academic_session = models.ForeignKey("schools.AcademicSession", on_delete=models.SET_NULL, null=True, blank=True, related_name="game_attempts")
    school_class = models.ForeignKey("schools.SchoolClass", on_delete=models.SET_NULL, null=True, blank=True, related_name="game_attempts")
    section = models.ForeignKey("schools.ClassSection", on_delete=models.SET_NULL, null=True, blank=True, related_name="game_attempts")
    game = models.ForeignKey(
        GameActivity,
        on_delete=models.PROTECT,
        related_name="attempts",
    )
    game_version = models.PositiveSmallIntegerField(default=1)
    attempt_number = models.PositiveIntegerField(default=1)
    score = models.PositiveIntegerField(default=0)
    max_score = models.PositiveIntegerField(default=0)
    correct_count = models.PositiveIntegerField(default=0)
    incorrect_count = models.PositiveIntegerField(default=0)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.IN_PROGRESS,
        db_index=True,
    )
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    time_taken_seconds = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["-started_at", "-id"]
        constraints = [
            models.UniqueConstraint(
                fields=["student", "game", "attempt_number"],
                name="unique_student_game_attempt_number",
            ),
        ]
        indexes = [
            models.Index(
                fields=["student", "status", "-started_at"],
                name="ga_student_status_idx",
            ),
            models.Index(
                fields=["game", "status", "-started_at"],
                name="ga_game_status_idx",
            ),
            models.Index(fields=["school", "school_class", "section", "status"], name="ga_school_class_status_idx"),
            models.Index(
                fields=["school", "academic_session", "student", "-started_at"],
                name="ga_school_session_student_idx",
            ),
        ]

    def __str__(self):
        return f"{self.student_id}: {self.game_id} attempt {self.attempt_number}"


class GameQuestionResponse(models.Model):
    """Stores a learner response; answer keys remain in the Question bank."""

    attempt = models.ForeignKey(
        GameAttempt,
        on_delete=models.CASCADE,
        related_name="responses",
    )
    question = models.ForeignKey(
        Question,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="game_responses",
    )
    selected_answer = models.JSONField(default=dict, blank=True)
    response_data = models.JSONField(default=dict, blank=True)
    is_correct = models.BooleanField(null=True, blank=True)
    points_awarded = models.PositiveIntegerField(default=0)
    response_time_seconds = models.PositiveIntegerField(default=0)
    attempts_count = models.PositiveSmallIntegerField(default=1)
    responded_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["responded_at", "id"]
        constraints = [
            models.UniqueConstraint(
                fields=["attempt", "question"],
                name="unique_question_response_per_attempt",
            ),
        ]
        indexes = [
            models.Index(
                fields=["attempt", "is_correct"],
                name="gr_attempt_correct_idx",
            ),
        ]

    def __str__(self):
        return f"Attempt {self.attempt_id}: question {self.question_id}"
