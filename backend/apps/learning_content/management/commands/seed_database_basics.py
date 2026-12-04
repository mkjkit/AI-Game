from django.core.management.base import BaseCommand
from django.db import transaction

from apps.learning_content.models import (
    Chapter,
    Course,
    Flashcard,
    LearningArea,
    LearningMaterial,
    Topic,
)


# Phase 1: Chapter 1 is fully authored. Later chapters will be added in
# separate, reviewable phases so unfinished lessons are never published.
CHAPTER_ONE = {
    "title": "Introduction to Databases",
    "description": "Discover why databases are used, how they organise information, and how a school can use one to manage student records.",
    "topics": [
        {
            "title": "Why do we need databases?",
            "description": "Explore everyday information problems and how databases help solve them.",
            "lessons": [
                (
                    "A school without a database",
                    "Imagine a school with 1,000 students. Student names, classes, attendance and exam marks are written in different registers and spreadsheets. Finding one student's complete record takes time. The same student's name may be typed differently in two files, and an old copy may contain outdated information.\n\nA database gives the school an organised place to store and manage related information. Instead of searching through many registers, staff can ask the database for the records they need.",
                    "introduction",
                    "",
                ),
                (
                    "What is a database?",
                    "A database is an organised collection of information that can be stored, searched, changed and managed. A school database might contain information about students, teachers, classes, subjects, attendance and examination results.\n\nA database is more than a list on a screen: it has a structure that helps keep information organised and supports reliable operations such as adding a student or finding all students in Class 8.",
                    "explanation",
                    "",
                ),
                (
                    "Where are databases used?",
                    "Banks use databases to manage accounts and transactions. Hospitals use them for appointments and patient records. Online shops use them for products, customers and orders. Schools use them for students, attendance, examinations and report cards.\n\nWhenever an application needs to store information and find it again later, a database may be part of the system.",
                    "real_life",
                    "",
                ),
            ],
            "cards": [
                ("What is a database?", "An organised collection of information that can be stored, searched, changed and managed."),
                ("Why might a school need a database?", "To organise student, teacher, class, attendance and examination information in one managed system."),
                ("Name two places where databases are used.", "Examples include banks, hospitals, schools and online shops."),
            ],
        },
        {
            "title": "Tables, rows and columns",
            "description": "Understand the basic structure used to organise information in a relational database.",
            "lessons": [
                (
                    "A table is like a register",
                    "A table stores information about one kind of thing. For example, a students table stores student records. Think of it as a carefully organised school register. Each table has a name that describes the information it contains.",
                    "explanation",
                    "",
                ),
                (
                    "Rows are records",
                    "Each row in a table is one record. In a students table, one row represents one student. A row brings together the values that describe that student, such as the student's ID, name and class.",
                    "explanation",
                    "",
                ),
                (
                    "Columns are fields",
                    "Each column describes one property of the records. In a students table, columns might be student_id, full_name and class_name. Every value in a column should represent the same kind of information.\n\nExample students table:\n\nstudent_id | full_name | class_name\n101 | Asha Verma | 8A\n102 | Rahul Singh | 8B\n103 | Meera Das | 8A",
                    "table",
                    "",
                ),
            ],
            "cards": [
                ("What does one row represent in a students table?", "One student record."),
                ("What does a column describe?", "One property or field, such as a student's name or class."),
                ("In a students table, what could student_id be?", "A column that stores an identifier for each student."),
            ],
        },
        {
            "title": "Database, DBMS and PostgreSQL",
            "description": "Distinguish stored data from the software that manages it, and meet PostgreSQL.",
            "lessons": [
                (
                    "Database and DBMS are different",
                    "The database is the organised information. A Database Management System (DBMS) is software used to create, store, retrieve, update and protect that information.\n\nThink of a library: the catalogue records are the organised information, while the library system is the software that helps staff search and manage those records.",
                    "explanation",
                    "",
                ),
                (
                    "Meet PostgreSQL",
                    "PostgreSQL is a powerful, open-source relational database management system. It stores information in related tables and understands SQL, the language commonly used to work with relational databases.\n\nIn this course, we will use PostgreSQL rather than Oracle. We will practise with pgAdmin 4, a graphical tool, and psql, a command-line tool.",
                    "introduction",
                    "",
                ),
                (
                    "What is SQL?",
                    "SQL stands for Structured Query Language. It is used to define database structures and work with the information stored in them. For example, SQL can create a students table, add a student, find students in Class 8 and update a student's details.\n\nYou will learn SQL step by step and later learn PostgreSQL's procedural language, PL/pgSQL.",
                    "explanation",
                    "",
                ),
            ],
            "cards": [
                ("What is a DBMS?", "Software used to create, manage, retrieve, update and protect databases."),
                ("Which DBMS will we use in this course?", "PostgreSQL."),
                ("What does SQL stand for?", "Structured Query Language."),
            ],
        },
        {
            "title": "Your Smart School project",
            "description": "Connect the course to a practical project that will grow as you learn new database concepts.",
            "lessons": [
                (
                    "The project challenge",
                    "Your mission is to help a school manage information using a Smart School Management System. The school needs to manage students, teachers, classes, subjects, attendance, examinations and marks.\n\nWe will build the database gradually. First we will understand tables and records. Later we will connect tables, write SQL queries, create database functions and connect the database to a Python and Django backend.",
                    "activity",
                    "",
                ),
                (
                    "Plan the first student register",
                    "Before creating a table, decide what information the school really needs. A first student register could contain student_id, full_name, date_of_birth and class_name. Later, we will improve this design by creating separate tables for classes and students and connecting them with relationships.\n\nDo not store every possible detail. Choose fields that have a clear purpose and use suitable data types when we study them in the next chapters.",
                    "key_points",
                    "",
                ),
                (
                    "Chapter 1 checkpoint",
                    "You should now be able to explain what a database is, why organisations use databases, the difference between a database and a DBMS, and the meaning of a table, row and column.\n\nProject checkpoint: draw a students table with at least three student records. Label the table name, column headings and rows. Be ready to explain what each row and column represents.",
                    "learning_outcome",
                    "",
                ),
            ],
            "cards": [
                ("What is the name of our course project?", "Smart School Management System."),
                ("Name four kinds of information the school system will manage.", "Students, teachers, classes, attendance, subjects, examinations or marks."),
                ("What is the first project checkpoint?", "Draw a students table with column headings and at least three student records."),
            ],
        },
    ],
}


class Command(BaseCommand):
    help = "Create or update Database Basics Chapter 1 learning content and flashcards."

    @transaction.atomic
    def handle(self, *args, **options):
        area, _ = LearningArea.objects.update_or_create(
            name="Database & SQL",
            defaults={
                "icon": "🗄️",
                "description": "Learn databases, SQL and practical data management.",
                "order": 5,
                "published": True,
                "archived": False,
            },
        )
        course, _ = Course.objects.update_or_create(
            learning_area=area,
            title="Database Basics",
            defaults={
                "description": "A beginner-friendly, project-based introduction to databases, PostgreSQL, SQL and full-stack data applications.",
                "target_grade": "",
                "difficulty": Course.Difficulty.BEGINNER,
                "order": 1,
                "published": True,
                "archived": False,
            },
        )
        chapter, _ = Chapter.objects.update_or_create(
            course=course,
            chapter_number=1,
            defaults={
                "title": CHAPTER_ONE["title"],
                "description": CHAPTER_ONE["description"],
                "order": 1,
                "published": True,
                "archived": False,
            },
        )

        lesson_count = 0
        card_count = 0
        for topic_order, topic_data in enumerate(CHAPTER_ONE["topics"], start=1):
            topic, _ = Topic.objects.update_or_create(
                chapter=chapter,
                title=topic_data["title"],
                defaults={
                    "description": topic_data["description"],
                    "order": topic_order,
                    "published": True,
                    "archived": False,
                },
            )
            for material_order, (title, body, kind, code) in enumerate(topic_data["lessons"], start=1):
                LearningMaterial.objects.update_or_create(
                    topic=topic,
                    title=title,
                    defaults={
                        "material_type": kind,
                        "content": body,
                        "code": code,
                        "difficulty": LearningMaterial.Difficulty.BEGINNER,
                        "order": material_order,
                        "published": True,
                        "archived": False,
                    },
                )
                lesson_count += 1

            for card_order, (question, answer) in enumerate(topic_data["cards"], start=1):
                Flashcard.objects.update_or_create(
                    topic=topic,
                    question=question,
                    defaults={
                        "answer": answer,
                        "hint": "",
                        "order": card_order,
                        "published": True,
                        "archived": False,
                    },
                )
                card_count += 1

        self.stdout.write(self.style.SUCCESS(
            f"Database Basics ready: Chapter 1, {len(CHAPTER_ONE['topics'])} topics, "
            f"{lesson_count} learning materials and {card_count} flashcards."
        ))
