from django.contrib import admin

from .models import (
    Chapter, CodeLabExercise, CodingChallenge, Course, Flashcard,
    GameActivity, LearningArea, LearningMaterial, PracticeExercise,
    Question, Quiz, QuizQuestion, Topic,
)

admin.site.register([
    LearningArea, Course, Chapter, Topic, LearningMaterial,
    Question, Quiz, QuizQuestion, PracticeExercise, CodeLabExercise,
    Flashcard, GameActivity, CodingChallenge,
])
