from django.core.management.base import BaseCommand
from django.db import transaction

from apps.learning_content.models import (
    Chapter, CodingChallenge, Course, Flashcard, LearningArea,
    LearningMaterial, Question, Topic,
)

CURRICULUM = [
  [
    "What is Software Development?",
    "Understand applications and the people and parts involved in building them.",
    "An application is a set of instructions that helps people do a task. A school library app helps students find and borrow books.",
    "Think of a school library: students, books and a librarian work together. Software also has different parts working together.",
    "A website can show information, while a web application also lets people perform tasks such as borrowing a book.",
    "What is an application?",
    "A tool that helps a user perform a task",
    [
      "A computer screen only",
      "A type of keyboard",
      "A printed poster"
    ],
    "Which example is a web application?",
    "An online library where students can search and borrow books",
    [
      "A photo of a library",
      "A printed book",
      "A blank webpage"
    ],
    "What does software development mean?",
    "Planning, building, testing and improving software",
    [
      "Only buying a computer",
      "Only drawing a logo",
      "Only typing a document"
    ],
    "Draw or describe a school library application and identify its users."
  ],
  [
    "How the Internet Works",
    "Learn how browsers, servers and requests communicate.",
    "Your browser is like a student asking the librarian for a book. The server receives the request and sends back a response.",
    "A client is the device or program asking for information. A server is a computer or program that responds to requests.",
    "HTTP is a set of rules for web communication. HTTPS adds encryption to protect information while it travels.",
    "What is a client?",
    "A program or device that requests a service",
    [
      "A database table",
      "A network cable",
      "A printer"
    ],
    "What does a server do?",
    "Receives requests and sends responses",
    [
      "Only displays keyboard keys",
      "Only stores pictures on a screen",
      "Deletes every request"
    ],
    "What does HTTPS help provide?",
    "Encrypted communication",
    [
      "Faster typing",
      "More screen brightness",
      "Automatic backups"
    ],
    "Draw a request and response between a student's browser and a library server."
  ],
  [
    "Understanding Full Stack Architecture",
    "See how frontend, backend and database work as one system.",
    "Full stack development means building the user-facing part, the server-side part and the data storage that work together.",
    "The frontend is the shop counter, the backend is the staff processing the order, and the database is the stock register.",
    "A typical flow is browser → API → backend logic → database, followed by a response back to the browser.",
    "Which part displays buttons and forms?",
    "Frontend",
    [
      "Database",
      "Backend server only",
      "ORM"
    ],
    "Which part checks whether a book can be borrowed?",
    "Backend",
    [
      "CSS",
      "Browser address bar",
      "Image file"
    ],
    "Where are book records stored?",
    "Database",
    [
      "Button",
      "Heading",
      "Browser tab"
    ],
    "Trace the steps that happen after a student clicks Borrow Book."
  ],
  [
    "Understanding Frontend Packages",
    "Learn what frontend libraries and frameworks do and how to choose them.",
    "A frontend package gives developers ready tools for building screens. React helps create reusable user-interface components.",
    "HTML describes content, CSS styles it, and JavaScript makes it interactive. React helps organize interactive screens into components.",
    "Choose a frontend tool by considering project size, team skills, accessibility, documentation, ecosystem and performance needs.",
    "What is React mainly used for?",
    "Building user interfaces",
    [
      "Storing database backups",
      "Managing Wi-Fi routers",
      "Writing SQL tables"
    ],
    "What does CSS control?",
    "The appearance and layout of a webpage",
    [
      "Database passwords",
      "Server memory",
      "API authentication"
    ],
    "What should guide package selection?",
    "Project needs, team skills and package quality",
    [
      "The longest package name",
      "Only its logo colour",
      "Random choice"
    ],
    "Compare two frontend tools and explain which one you would choose for a small library screen."
  ],
  [
    "Building the Frontend",
    "Create screens from components, forms, buttons and navigation.",
    "A component is like a reusable classroom object. Build a BookCard once and use it for many books.",
    "A page can contain a header, search box, book list and borrow button. Smaller components make the page easier to maintain.",
    "A form collects information. State stores changing information such as the search text or selected book.",
    "What is a component?",
    "A reusable part of a user interface",
    [
      "A database password",
      "A network switch",
      "A server room"
    ],
    "Which element is suitable for entering a book title?",
    "Input field",
    [
      "Footer",
      "Image alt text",
      "Database index"
    ],
    "What is UI state?",
    "Information that can change while the user interacts",
    [
      "A permanent printed label",
      "A database engine",
      "A programming language"
    ],
    "Sketch a library page and split it into reusable components."
  ],
  [
    "Frontend to Backend Communication",
    "Understand APIs, HTTP methods, JSON and browser requests.",
    "The frontend sends a request to the backend like a student handing a request slip to the librarian.",
    "An API is a defined way for software parts to communicate. JSON is a common format for sending structured data.",
    "GET reads data, POST creates data, PUT or PATCH updates data, and DELETE removes data.",
    "Which HTTP method usually reads a list of books?",
    "GET",
    [
      "POST",
      "DELETE",
      "PATCH"
    ],
    "What is JSON used for?",
    "Exchanging structured data",
    [
      "Styling buttons",
      "Drawing icons",
      "Compressing images only"
    ],
    "Which method commonly creates a borrow request?",
    "POST",
    [
      "GET",
      "HEAD",
      "OPTIONS"
    ],
    "Write a sample JSON object describing a book with title, author and available status."
  ],
  [
    "Understanding Backend Packages",
    "Explore server frameworks and how to choose one.",
    "A backend framework is like a set of ready-made tools for the librarian's office: it helps receive requests and apply rules.",
    "Node.js runs JavaScript on a server. Express is a lightweight Node.js web framework. Django is a Python web framework.",
    "Choose a backend based on language skills, built-in features, security support, ecosystem, deployment and project complexity.",
    "What is Express?",
    "A web framework for Node.js",
    [
      "A database language",
      "A CSS framework",
      "A browser"
    ],
    "Django is written for which language?",
    "Python",
    [
      "Java",
      "CSS",
      "SQL"
    ],
    "What is a backend framework used for?",
    "Handling server requests and application logic",
    [
      "Only changing font size",
      "Only drawing pictures",
      "Only editing videos"
    ],
    "Choose between Express and Django for a school library and give two reasons."
  ],
  [
    "Building Backend APIs",
    "Create routes and endpoints that respond to requests.",
    "A route is like a counter number in the library. Each route handles a particular kind of request.",
    "An endpoint combines a URL and an HTTP method, such as GET /books. The backend reads the request and sends a response.",
    "A good API validates input, returns suitable status codes and avoids exposing private information.",
    "What is an API endpoint?",
    "A specific route and method used to access a function",
    [
      "A monitor cable",
      "A database row only",
      "A CSS colour"
    ],
    "Which status code usually means success?",
    "200",
    [
      "404",
      "500",
      "301"
    ],
    "Why validate incoming data?",
    "To reject missing or invalid information",
    [
      "To change screen brightness",
      "To make URLs longer",
      "To remove all users"
    ],
    "Design three endpoints for listing books, adding a book and requesting a book."
  ],
  [
    "Backend Business Logic",
    "Understand rules, validation, authentication and authorization.",
    "The librarian checks rules before lending a book. Software uses business logic to make the same decisions consistently.",
    "Business logic describes what an application is allowed to do, such as a student borrowing at most two books.",
    "Authentication asks who you are. Authorization checks what you are allowed to do. The backend must enforce important rules.",
    "What is business logic?",
    "Rules that control how an application works",
    [
      "The colour of a button",
      "The size of a monitor",
      "A keyboard shortcut"
    ],
    "What does authentication check?",
    "Who the user is",
    [
      "Which font is selected",
      "How many pixels a screen has",
      "Which database is fastest"
    ],
    "What does authorization check?",
    "What an identified user is allowed to do",
    [
      "The user's screen size",
      "The browser theme",
      "The keyboard language"
    ],
    "Write three rules for borrowing books and decide where each rule should be checked."
  ],
  [
    "Understanding Databases",
    "Learn tables, records, keys, relationships and SQL.",
    "A database is like a carefully organised library register that can store thousands of book and student records.",
    "A table contains rows and columns. A row is one record; a column stores one kind of information.",
    "A primary key identifies a record. A foreign key connects related records, such as a borrowing record to a student and a book.",
    "What is a row in a database table?",
    "One record",
    [
      "A screen button",
      "A website address",
      "A programming loop"
    ],
    "What does a primary key do?",
    "Uniquely identifies a record",
    [
      "Changes the page colour",
      "Connects to Wi-Fi",
      "Starts the browser"
    ],
    "What does a foreign key help create?",
    "A relationship between tables",
    [
      "A font style",
      "A new browser tab",
      "A video"
    ],
    "Design Students, Books and BorrowRecords tables and identify their keys."
  ],
  [
    "Understanding ORM",
    "Learn why applications use object-relational mapping.",
    "An ORM is like a translator between the backend's objects and the database's tables.",
    "A model describes a type of record. The ORM can create, read, update and delete records without writing every SQL statement manually.",
    "ORM tools include Django ORM, Prisma and SQLAlchemy. They differ in language and design but help map application data to relational databases.",
    "What does ORM stand for?",
    "Object-Relational Mapping",
    [
      "Online Record Machine",
      "Object Route Method",
      "Open Request Manager"
    ],
    "What does an ORM model commonly represent?",
    "A database entity or table",
    [
      "A CSS animation",
      "A browser window",
      "A network cable"
    ],
    "Which is an ORM used with Django?",
    "Django ORM",
    [
      "Tailwind CSS",
      "React Router",
      "HTML"
    ],
    "Explain how a Book object could be saved as a row in a database table."
  ],
  [
    "Connecting Backend to Database",
    "Understand connection settings, credentials, migrations and database errors.",
    "The backend connects to the database like the librarian opening the secure register using the correct key.",
    "A connection configuration identifies the database host, port, name and login credentials. Secrets should be kept outside source code.",
    "Migrations describe planned changes to database structure. They help keep the database schema aligned with application models.",
    "What is a database connection string used for?",
    "It provides details needed to connect to a database",
    [
      "It styles a webpage",
      "It creates an image",
      "It changes a keyboard layout"
    ],
    "What is a migration?",
    "A managed change to the database structure",
    [
      "A browser bookmark",
      "A CSS class",
      "A type of monitor"
    ],
    "Where should database passwords be kept?",
    "In protected environment configuration or a secrets manager",
    [
      "In public source code",
      "Inside a webpage heading",
      "In a public Git repository"
    ],
    "Describe the steps to connect a backend to PostgreSQL without exposing the password."
  ],
  [
    "Understanding MVC Architecture",
    "Learn Model, View and Controller and why responsibilities are separated.",
    "Think of a library: the display board shows books, the librarian handles requests, and the register stores book information.",
    "The Model represents data and data operations. The View presents information. The Controller receives an action and coordinates the work.",
    "MVC separates responsibilities so code is easier to understand, test, change and maintain. Frameworks may use related patterns with different names.",
    "In MVC, which part represents data?",
    "Model",
    [
      "View",
      "Controller",
      "Browser"
    ],
    "Which MVC part presents information to the user?",
    "View",
    [
      "Model",
      "Database server",
      "Controller"
    ],
    "Why separate responsibilities?",
    "To make code easier to maintain and test",
    [
      "To make every file identical",
      "To remove the need for testing",
      "To avoid using functions"
    ],
    "Map the steps of a borrow-book request to Model, View and Controller."
  ],
  [
    "Putting Everything Together",
    "Connect frontend, API, backend, ORM and database in one application.",
    "A student clicks Borrow. The frontend sends a request, the backend checks rules, the ORM accesses the database, and the frontend shows the result.",
    "A full request lifecycle includes user action, HTTP request, route handling, validation, business logic, database operation and HTTP response.",
    "Good folder structure groups related code. Tests check that each part and the complete flow behave correctly.",
    "Which component sends an API request from the browser?",
    "Frontend",
    [
      "Database",
      "ORM only",
      "Database migration"
    ],
    "Which part translates model operations into database queries?",
    "ORM",
    [
      "CSS",
      "Browser",
      "Image editor"
    ],
    "What should happen after the backend finishes a request?",
    "It sends a response to the frontend",
    [
      "It closes the student's computer",
      "It deletes the browser",
      "It changes the keyboard"
    ],
    "Draw the complete architecture and explain a Borrow Book request from click to response."
  ],
  [
    "Deploying and Maintaining an Application",
    "Understand hosting, environments, security, testing and maintenance.",
    "Deployment is like opening the library to the whole school after testing it in a practice room.",
    "Development is where programmers build and test. Production is the live environment used by real users.",
    "Use HTTPS, protected secrets, backups, access controls, logs and updates. Test changes before releasing them.",
    "What is deployment?",
    "Making an application available in its target environment",
    [
      "Deleting source code",
      "Changing a variable name",
      "Drawing a wireframe"
    ],
    "Why use environment variables?",
    "To configure an application without hardcoding environment-specific secrets",
    [
      "To decorate buttons",
      "To create HTML headings",
      "To replace testing"
    ],
    "Why make database backups?",
    "To help recover data after loss or damage",
    [
      "To increase font size",
      "To remove authentication",
      "To avoid writing code"
    ],
    "Create a deployment checklist for the school library application."
  ]
]

class Command(BaseCommand):
    help = "Create or update the Full Stack course and its learning activities."

    @transaction.atomic
    def handle(self, *args, **options):
        area, _ = LearningArea.objects.update_or_create(
            name="Web Development",
            defaults={"description": "Learn how websites and applications are built.", "icon": "🌐", "order": 2, "published": True, "archived": False},
        )
        course, _ = Course.objects.update_or_create(
            learning_area=area,
            title="Full Stack",
            defaults={"description": "A beginner-friendly journey through frontend, backend, APIs, databases, ORM, MVC and complete application development using a school library project.", "target_grade": "6-12", "difficulty": Course.Difficulty.BEGINNER, "order": 4, "published": True, "archived": False},
        )
        lesson_count = card_count = question_count = challenge_count = 0
        for number, row in enumerate(CURRICULUM, start=1):
            (title, description, lesson1, lesson2, lesson3,
             q1, a1, d1, q2, a2, d2, q3, a3, d3, challenge) = row
            chapter, _ = Chapter.objects.update_or_create(
                course=course, chapter_number=number,
                defaults={"title": title, "description": description, "order": number, "published": True, "archived": False},
            )
            topic, _ = Topic.objects.update_or_create(
                chapter=chapter, title=title,
                defaults={"description": description, "order": 1, "published": True, "archived": False},
            )
            lessons = [
                ("Understand the idea", lesson1, ""),
                ("See how it works", lesson2, ""),
                ("Connect it to software", lesson3, ""),
            ]
            for order, (lesson_title, body, code) in enumerate(lessons, start=1):
                LearningMaterial.objects.update_or_create(
                    topic=topic, title=lesson_title,
                    defaults={"material_type": "explanation", "content": body, "code": code, "difficulty": LearningMaterial.Difficulty.BEGINNER, "order": order, "published": True, "archived": False},
                )
                lesson_count += 1
            cards = [
                (f"What is {title.lower()}?", description),
                ("Explain it using the school library example.", lesson2),
                ("What should you remember?", lesson3),
            ]
            for order, (question, answer) in enumerate(cards, start=1):
                Flashcard.objects.update_or_create(
                    topic=topic, question=question,
                    defaults={"answer": answer, "hint": "Try explaining it in your own words.", "order": order, "published": True, "archived": False},
                )
                card_count += 1
            questions = [(q1, a1, d1, "Choose the best definition."), (q2, a2, d2, "Think about the library example."), (q3, a3, d3, "Review the lesson explanation.")]
            for order, (question, answer, distractors, explanation) in enumerate(questions, start=1):
                Question.objects.update_or_create(
                    topic=topic, question_text=question,
                    defaults={
                        "question_type": Question.QuestionType.MCQ,
                        "options": [answer] + distractors,
                        "correct_answer": {"answer": answer},
                        "explanation": explanation + " " + answer,
                        "difficulty": Question.Difficulty.BEGINNER,
                        "default_marks": 1, "published": True, "archived": False,
                    },
                )
                question_count += 1
            CodingChallenge.objects.update_or_create(
                topic=topic, title=f"Full Stack activity: {title}",
                defaults={
                    "problem_statement": challenge,
                    "input_description": "Use the lesson and the school library example.",
                    "output_description": "A clear explanation, diagram or small working example.",
                    "starter_code": "# Full Stack learning activity\n# Write your notes, diagram or example here.",
                    "hints": ["Break the task into small steps.", "Use the school library example.", "Explain why each part is needed."],
                    "test_cases": [], "difficulty": "beginner", "order": 1,
                    "published": True, "archived": False,
                },
            )
            challenge_count += 1
        self.stdout.write(self.style.SUCCESS(
            f"Full Stack course ready: {len(CURRICULUM)} chapters, {lesson_count} lessons, "
            f"{card_count} flashcards, {question_count} MCQs and {challenge_count} challenges."
        ))
