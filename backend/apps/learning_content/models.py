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
