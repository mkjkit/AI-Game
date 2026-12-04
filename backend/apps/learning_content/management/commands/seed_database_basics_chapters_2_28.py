from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from apps.learning_content.models import (
    Chapter, Course, Flashcard, GameActivity, GameQuestion, LearningArea,
    LearningMaterial, Question, Quiz, QuizQuestion, Topic,
)

# chapter number, title, description, (topic title, objective, example)
CHAPTERS = [
(2,"PostgreSQL Environment Setup","Prepare a local PostgreSQL workspace.",[("Install and verify PostgreSQL","Verify the server and client tools.","SELECT version();"),("Use pgAdmin and psql","Connect with a GUI and command-line client.","SELECT current_database(), current_user;"),("Create the project database","Create and connect to smart_school.","CREATE DATABASE smart_school;")]),
(3,"Understanding Tables and Data Types","Understand relational tables and choose suitable types.",[("Tables, rows and columns","Map a school register to tables, records and fields.","SELECT student_id, full_name FROM students;"),("Numeric and text types","Choose integer, numeric, varchar and text.","CREATE TABLE fee_demo (amount NUMERIC(10,2), note TEXT);"),("Date, time and Boolean types","Represent dates, timestamps and true/false values.","CREATE TABLE attendance_demo (attended_on DATE, present BOOLEAN);")]),
(4,"Creating and Managing Tables","Create, inspect, alter and safely remove tables.",[("CREATE TABLE","Define columns and data types.","CREATE TABLE classes (class_id INTEGER, class_name VARCHAR(30));"),("ALTER TABLE","Add or change columns as a schema evolves.","ALTER TABLE classes ADD COLUMN room_no VARCHAR(12);"),("DROP TABLE and schema inspection","Understand destructive changes and inspect schemas.","SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';")]),
(5,"Constraints and Relationships","Protect data quality and connect school records.",[("Primary and unique keys","Identify records and prevent duplicate identifiers.","CREATE TABLE students (student_id BIGINT PRIMARY KEY, admission_no TEXT UNIQUE);"),("Foreign keys and check constraints","Enforce valid references and allowed values.","ALTER TABLE students ADD CONSTRAINT age_check CHECK (age BETWEEN 3 AND 25);"),("One-to-many and many-to-many","Model classes, students, subjects and enrolments.","CREATE TABLE student_subjects (student_id BIGINT REFERENCES students(student_id), subject_id BIGINT REFERENCES subjects(subject_id), PRIMARY KEY (student_id, subject_id));")]),
(6,"Basic SQL Queries","Retrieve, sort and limit records.",[("SELECT and FROM","Choose columns and source table.","SELECT student_id, full_name FROM students;"),("Aliases and DISTINCT","Name output columns and remove duplicates.","SELECT DISTINCT class_name AS class FROM students;"),("ORDER BY and LIMIT","Sort results and return a manageable number of rows.","SELECT full_name FROM students ORDER BY full_name LIMIT 10;")]),
(7,"Operators and Conditions","Filter records using comparison and logical operators.",[("Comparison and logical operators","Combine conditions to find matching records.","SELECT * FROM students WHERE class_name = '6A' AND active = TRUE;"),("IN and BETWEEN","Match a list of values or a range.","SELECT * FROM marks WHERE score BETWEEN 70 AND 100;"),("LIKE and NULL checks","Search text patterns and test missing values.","SELECT * FROM students WHERE full_name ILIKE 'a%' AND guardian_phone IS NOT NULL;")]),
(8,"SQL Functions","Transform text, numbers and dates.",[("String functions","Clean and inspect text values.","SELECT UPPER(full_name), LENGTH(full_name) FROM students;"),("Numeric functions and casting","Round values and convert compatible types.","SELECT ROUND(AVG(score), 2) FROM marks;"),("Date and time functions","Extract date parts and calculate intervals.","SELECT CURRENT_DATE, EXTRACT(YEAR FROM CURRENT_DATE);")]),
(9,"Aggregate Functions and Grouping","Summarise school data with aggregates.",[("COUNT, SUM and AVG","Count records and calculate totals and averages.","SELECT COUNT(*), AVG(score) FROM marks;"),("MIN and MAX with GROUP BY","Summarise highest and lowest marks by subject.","SELECT subject_id, MIN(score), MAX(score) FROM marks GROUP BY subject_id;"),("HAVING","Filter grouped results after aggregation.","SELECT class_id, COUNT(*) FROM students GROUP BY class_id HAVING COUNT(*) > 30;")]),
(10,"Understanding All Types of JOINs","Combine related data from multiple tables.",[("INNER and LEFT JOIN","Return matches or preserve every left-side row.","SELECT s.full_name, c.class_name FROM students s LEFT JOIN classes c ON c.class_id = s.class_id;"),("RIGHT and FULL JOIN","Understand right-side and complete preservation.","SELECT s.student_id, a.attended_on FROM students s FULL JOIN attendance a ON a.student_id = s.student_id;"),("CROSS and self JOIN","Create combinations and compare rows in one table.","SELECT a.full_name, b.full_name FROM students a CROSS JOIN students b LIMIT 10;")]),
(11,"Subqueries and Nested Queries","Use a query inside another query.",[("Scalar subqueries","Use a single-value query in a condition.","SELECT full_name FROM students WHERE class_id = (SELECT class_id FROM classes WHERE class_name = '6A');"),("IN and EXISTS","Test membership and existence of related rows.","SELECT s.full_name FROM students s WHERE EXISTS (SELECT 1 FROM attendance a WHERE a.student_id = s.student_id);"),("Correlated subqueries","Use an inner query that refers to the current outer row.","SELECT s.full_name FROM students s WHERE EXISTS (SELECT 1 FROM marks m WHERE m.student_id = s.student_id AND m.score >= 90);")]),
(12,"Advanced SQL Queries","Compose readable and expressive queries.",[("Common Table Expressions","Break a complex query into named steps.","WITH class_counts AS (SELECT class_id, COUNT(*) AS total FROM students GROUP BY class_id) SELECT * FROM class_counts;"),("CASE expressions","Create conditional labels and categories.","SELECT full_name, CASE WHEN active THEN 'Active' ELSE 'Inactive' END AS status FROM students;"),("UNION and set operations","Combine compatible result sets.","SELECT full_name FROM students UNION SELECT teacher_name FROM teachers;")]),
(13,"Window Functions","Calculate rankings and running summaries without collapsing rows.",[("OVER and PARTITION BY","Define groups for window calculations.","SELECT student_id, subject_id, score, AVG(score) OVER (PARTITION BY subject_id) FROM marks;"),("ROW_NUMBER, RANK and DENSE_RANK","Rank learners within a subject.","SELECT student_id, score, RANK() OVER (ORDER BY score DESC) FROM marks;"),("Running totals","Calculate cumulative values over ordered rows.","SELECT fee_date, amount, SUM(amount) OVER (ORDER BY fee_date) FROM fee_payments;")]),
(14,"Introduction to PL/pgSQL","Start writing procedural code inside PostgreSQL.",[("Anonymous blocks","Recognise DECLARE, BEGIN and END.","DO $$ BEGIN RAISE NOTICE 'Hello, Smart School'; END $$;"),("Variables and assignments","Declare variables and assign values.","DO $$ DECLARE n INTEGER; BEGIN SELECT COUNT(*) INTO n FROM students; RAISE NOTICE '%', n; END $$;"),("Types and output","Use suitable variable types and diagnostic messages.","DO $$ DECLARE d DATE := CURRENT_DATE; BEGIN RAISE NOTICE '%', d; END $$;")]),
(15,"Conditions and Loops","Control procedural flow with decisions and repetition.",[("IF and ELSIF","Run statements based on conditions.","DO $$ DECLARE score INTEGER := 82; BEGIN IF score >= 90 THEN RAISE NOTICE 'A'; ELSIF score >= 75 THEN RAISE NOTICE 'B'; ELSE RAISE NOTICE 'Practise'; END IF; END $$;"),("CASE statements","Choose an action from possible values.","DO $$ DECLARE g TEXT := 'A'; BEGIN CASE g WHEN 'A' THEN RAISE NOTICE 'Excellent'; ELSE RAISE NOTICE 'Continue'; END CASE; END $$;"),("LOOP, WHILE and FOR","Repeat a task safely and know when to stop.","DO $$ DECLARE i INTEGER; BEGIN FOR i IN 1..5 LOOP RAISE NOTICE '%', i; END LOOP; END $$;")]),
(16,"Functions and Procedures","Encapsulate reusable database operations.",[("Create and call a function","Create a function that returns a calculated value.","CREATE OR REPLACE FUNCTION add_marks(a INTEGER,b INTEGER) RETURNS INTEGER LANGUAGE SQL AS $$ SELECT a+b $$;"),("Parameters and return values","Pass inputs and return a typed result.","SELECT add_marks(35,40);"),("Procedures","Understand procedures and invoke them with CALL.","CREATE OR REPLACE PROCEDURE school_notice() LANGUAGE plpgsql AS $$ BEGIN RAISE NOTICE 'Welcome'; END $$;")]),
(17,"Cursors and Record Types","Process query results row by row when appropriate.",[("Record and row types","Store a complete row in a PL/pgSQL record.","DO $$ DECLARE r RECORD; BEGIN SELECT * INTO r FROM students LIMIT 1; RAISE NOTICE '%', r.full_name; END $$;"),("Explicit cursors","Declare, open and fetch from a cursor.","DECLARE student_cursor CURSOR FOR SELECT student_id, full_name FROM students;"),("Cursor lifecycle","Understand fetch, close and set-based alternatives.","CLOSE student_cursor;")]),
(18,"Triggers and Exception Handling","Automate controlled actions and handle errors.",[("Trigger timing","Distinguish BEFORE, AFTER and row-level triggers.","CREATE TRIGGER example_trigger BEFORE INSERT ON students FOR EACH ROW EXECUTE FUNCTION validate_student();"),("Trigger functions","Use NEW and OLD records in trigger functions.","CREATE OR REPLACE FUNCTION stamp_student() RETURNS TRIGGER LANGUAGE plpgsql AS $$ BEGIN NEW.updated_at := CURRENT_TIMESTAMP; RETURN NEW; END $$;"),("Exceptions","Catch expected errors without hiding failures.","DO $$ BEGIN RAISE EXCEPTION 'Example validation error'; EXCEPTION WHEN OTHERS THEN RAISE NOTICE 'Operation failed'; END $$;")]),
(19,"Database Normalization","Reduce duplication and update anomalies.",[("Functional dependencies","Identify when one attribute determines another.","-- student_id determines full_name and date_of_birth"),("First and Second Normal Forms","Remove repeating groups and partial dependencies.","-- Store one enrolment per student-subject row"),("Third Normal Form","Separate attributes that depend on non-key attributes.","-- Store class details in classes; reference class_id from students")]),
(20,"Indexing and Query Optimization","Improve query performance and inspect execution plans.",[("What indexes do","Understand lookup benefits and write/storage costs.","CREATE INDEX idx_students_class_id ON students(class_id);"),("Composite indexes","Choose columns based on query patterns.","CREATE INDEX idx_marks_subject_score ON marks(subject_id, score DESC);"),("EXPLAIN and query plans","Read a basic execution plan.","EXPLAIN SELECT * FROM students WHERE class_id = 6;")]),
(21,"Views and Materialized Views","Create reusable query interfaces and stored query results.",[("Create and query views","Save a SELECT definition as a reusable view.","CREATE VIEW active_students AS SELECT student_id, full_name FROM students WHERE active = TRUE;"),("Materialized views","Store query results for reporting workloads.","CREATE MATERIALIZED VIEW class_summary AS SELECT class_id, COUNT(*) AS total FROM students GROUP BY class_id;"),("Refresh and use cases","Refresh materialized results and understand freshness.","REFRESH MATERIALIZED VIEW class_summary;")]),
(22,"Transactions and Concurrency","Make related changes safely with concurrent users.",[("BEGIN, COMMIT and ROLLBACK","Group changes into an all-or-nothing transaction.","BEGIN; UPDATE fee_accounts SET balance = balance - 100 WHERE student_id = 1; ROLLBACK;"),("ACID properties","Explain atomicity, consistency, isolation and durability.","-- A fee transfer should never leave a partial update"),("Isolation and locking","Understand concurrent updates and row locks.","SELECT * FROM fee_accounts WHERE student_id = 1 FOR UPDATE;")]),
(23,"Database Security and Administration","Apply access control, backup and maintenance basics.",[("Roles and least privilege","Grant only the permissions a role needs.","CREATE ROLE report_reader; GRANT SELECT ON students TO report_reader;"),("Privileges and safe access","Revoke permissions and avoid application superusers.","REVOKE INSERT, UPDATE, DELETE ON students FROM report_reader;"),("Backup and restore","Recognise PostgreSQL backup and restore tools.","pg_dump -Fc -d smart_school -f smart_school.dump")]),
(24,"Python Database Connectivity","Connect Python programs to PostgreSQL safely.",[("Connect to PostgreSQL","Understand connection settings and open a connection.","import psycopg\nconn = psycopg.connect('dbname=smart_school user=school_app')"),("Parameterized queries and CRUD","Use parameters rather than SQL string concatenation.","cur.execute('SELECT * FROM students WHERE student_id = %s', (student_id,))"),("Transactions and resource handling","Commit or roll back and close resources reliably.","with conn.cursor() as cur:\n    cur.execute('SELECT COUNT(*) FROM students')")]),
(25,"Django ORM","Represent tables as Django models and query them.",[("Models and migrations","Define model fields and understand migration files.","class Student(models.Model):\n    full_name = models.CharField(max_length=150)"),("QuerySets and CRUD","Create, filter, update and delete records.","Student.objects.filter(active=True).order_by('full_name')"),("Relationships","Use ForeignKey and ManyToManyField relationships.","Student.objects.select_related('classroom').all()")]),
(26,"Django REST Framework Integration","Expose database-backed features through REST APIs.",[("Serializers and validation","Convert model data and validate inputs.","class Meta:\n    model = Student\n    fields = '__all__'"),("API views and permissions","Build endpoints and protect operations.","class StudentListView(generics.ListCreateAPIView):\n    queryset = Student.objects.all()"),("Pagination and API testing","Return manageable pages and test endpoints.","GET /api/students/?page=1")]),
(27,"Frontend Connection: HTML or React","Connect a user interface to the school API.",[("Fetch records from an API","Request data and render loading, success and error states.","fetch('/api/students/').then(r => r.json())"),("Forms and validation","Validate input before sending a request.","fetch('/api/students/', {method:'POST', body:JSON.stringify(payload)})"),("Update and delete records","Connect edit and delete actions to API endpoints.","fetch('/api/students/42/', {method:'DELETE'})")]),
(28,"Complete School Management Application","Integrate database, backend and frontend into a capstone.",[("Plan application modules","Break the capstone into school information modules.","Students, Teachers, Classes, Subjects, Attendance, Exams and Marks"),("Build integrated workflows","Connect models, APIs and screens.","Admission -> class assignment -> attendance -> exams -> report card"),("Test, secure and demonstrate","Validate data rules, permissions and end-to-end workflows.","Acceptance: admit student, assign class, record attendance and publish marks")]),
]

class Command(BaseCommand):
    help = "Seed Database Basics Chapters 2–28 as drafts; pass --publish after review."

    def add_arguments(self, parser):
        parser.add_argument("--publish", action="store_true", help="Publish the selected chapter(s) after content review.")
        parser.add_argument("--chapter", type=int, help="Seed only this chapter number (2–28).")

    @transaction.atomic
    def handle(self, *args, **options):
        publish = options["publish"]
        selected_chapters = [row for row in CHAPTERS if options["chapter"] is None or row[0] == options["chapter"]]
        if options["chapter"] is not None and not selected_chapters:
            raise CommandError("Choose a chapter number from 2 to 28.")
        area, _ = LearningArea.objects.update_or_create(
            name="Database & SQL",
            defaults={"icon":"🗄️","description":"Learn databases, SQL and practical data management.","order":5,"published":True,"archived":False},
        )
        course, _ = Course.objects.update_or_create(
            learning_area=area, title="Database Basics",
            defaults={"description":"A beginner-friendly, project-based introduction to databases, PostgreSQL, SQL and full-stack data applications.","difficulty":Course.Difficulty.BEGINNER,"order":1,"published":True,"archived":False},
        )
        totals = {"topics":0,"materials":0,"cards":0,"questions":0}
        for number, title, description, topic_rows in selected_chapters:
            chapter, _ = Chapter.objects.update_or_create(
                course=course, chapter_number=number,
                defaults={"title":title,"description":description,"order":number,"published":publish,"archived":False},
            )
            chapter_questions = []
            for topic_order, (topic_title, objective, example) in enumerate(topic_rows, 1):
                topic, _ = Topic.objects.update_or_create(
                    chapter=chapter, title=topic_title,
                    defaults={"description":objective,"order":topic_order,"published":publish,"archived":False},
                )
                totals["topics"] += 1
                lesson = (
                    f"Learning objective\n{objective}\n\n"
                    f"Understand the idea\n{objective} Connect this concept to the Smart School Management System: "
                    "students, teachers, classes, subjects, attendance, examinations or marks.\n\n"
                    f"Worked example\n{example}\n\n"
                    "Try it\nUse a small practice dataset. Predict the result before running the example, "
                    "then compare your prediction with the actual result. Explain each important part.\n\n"
                    "Remember\nUse clear names, suitable data types and test changes on practice data before "
                    "applying them to important records."
                )
                for order, (material_title, body, kind, code) in enumerate([
                    (f"{topic_title}: lesson and worked example", lesson, "explanation", example),
                    (f"{topic_title}: learning checkpoint", f"Explain this idea: {objective} Demonstrate it with a Smart School example and describe the expected result.", "learning_outcome", ""),
                ], 1):
                    LearningMaterial.objects.update_or_create(
                        topic=topic, title=material_title,
                        defaults={"material_type":kind,"content":body,"code":code,"difficulty":LearningMaterial.Difficulty.BEGINNER,"order":order,"published":publish,"archived":False},
                    )
                    totals["materials"] += 1
                cards = [
                    (f"What is the main idea of {topic_title}?", objective),
                    (f"How can {topic_title} help the Smart School project?", "It helps organise, retrieve, validate or safely use school information."),
                    (f"What should you check when practising {topic_title}?", "Check the input, expected result, actual result and whether the operation is safe for the data."),
                ]
                for order, (front, back) in enumerate(cards, 1):
                    Flashcard.objects.update_or_create(
                        topic=topic, question=front,
                        defaults={"answer":back,"hint":"Think about the lesson objective and school example.","order":order,"published":publish,"archived":False},
                    )
                    totals["cards"] += 1
                question_rows = [
                    (f"Which statement best describes {topic_title}?", [objective,"It only decorates a web page.","It removes the need to organise data.","Every record must be stored in one text field."], 0, f"This topic focuses on: {objective}"),
                    (f"What is a good way to practise {topic_title}?", ["Use a small Smart School example, predict the result and verify it.","Run unfamiliar commands on production data.","Ignore errors and assume the result is correct.","Copy values into unrelated columns."], 0, "A small, testable example makes the result easier to understand and verify."),
                    (f"Before applying {topic_title} to important records, what should you do?", ["Test on practice data and check the result.","Delete the backup.","Share administrator credentials.","Skip validation."], 0, "Testing and validation help protect important school information."),
                ]
                topic_questions = []
                for order, (prompt, choices, answer_index, explanation) in enumerate(question_rows, 1):
                    question, _ = Question.objects.update_or_create(
                        topic=topic, source_reference=f"database-basics:{number}:{topic_order}:{order}",
                        defaults={"question_text":prompt,"question_type":Question.QuestionType.MCQ,"code_snippet":example,"options":choices,"correct_answer":{"value":choices[answer_index]},"explanation":explanation,"difficulty":Question.Difficulty.BEGINNER,"default_marks":1,"tags":["database-basics",f"chapter-{number}"],"published":publish,"archived":False},
                    )
                    topic_questions.append(question)
                    chapter_questions.append(question)
                    totals["questions"] += 1
                quiz, _ = Quiz.objects.update_or_create(
                    topic=topic, title=f"Quick Check: {topic_title}",
                    defaults={"instructions":"Choose the best answer for each question.","time_limit_minutes":5,"pass_marks":2,"randomize_questions":False,"published":publish,"archived":False},
                )
                for order, question in enumerate(topic_questions, 1):
                    QuizQuestion.objects.update_or_create(quiz=quiz, question=question, defaults={"order":order,"marks":1})
            game_topic = Topic.objects.get(chapter=chapter, title=topic_rows[0][0])
            game, _ = GameActivity.objects.update_or_create(
                topic=game_topic, game_key=f"database-basics-chapter-{number}-challenge",
                defaults={"title":f"Chapter {number}: Database Challenge","description":f"Practise the key ideas from {title} using Smart School scenarios.","game_type":"quiz","version":1,"configuration":{"instructions":"Choose the best answer and read the explanation."},"order":1,"published":publish,"archived":False},
            )
            for sequence, question in enumerate(chapter_questions, 1):
                GameQuestion.objects.update_or_create(
                    game=game, question=question,
                    defaults={"sequence":sequence,"points":1,"configuration":{"hint":"Use the lesson example and think about the Smart School data."},"is_active":True},
                )
        self.stdout.write(self.style.SUCCESS(
            f"Database Basics Chapters 2–28 seeded as {'published' if publish else 'draft'}: "
            f"{len(selected_chapters)} chapters, {totals['topics']} topics, {totals['materials']} materials, "
            f"{totals['cards']} flashcards, {totals['questions']} MCQs and {len(selected_chapters)} games. "
            "Chapter 1 was not modified."
        ))
