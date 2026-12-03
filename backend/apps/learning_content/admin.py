from django.contrib import admin

from .models import Chapter, Course, LearningArea, LearningMaterial, Topic

admin.site.register(LearningArea)
admin.site.register(Course)
admin.site.register(Chapter)
admin.site.register(Topic)
admin.site.register(LearningMaterial)
