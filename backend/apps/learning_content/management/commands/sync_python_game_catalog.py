from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.learning_content.models import Chapter, GameActivity, LearningArea


# Stable catalogue keys deliberately include the chapter number because older
# frontend game IDs are not guaranteed to be globally unique.
GAMES = {
    1: [
        ("pizza", "Pizza Factory Challenge", "Divide fairly and understand input, processing, storage and output.", "Fractions and computer hardware"),
        ("computer", "Build Your Computer", "Choose components and stay within a real-world budget.", "Budget maths and hardware"),
        ("detective", "Hardware or Software Detective", "Classify the tools used in a computer lab.", "Hardware and software"),
        ("python", "Python Launch Mission", "Put the steps in order and start the Python interpreter.", "Python setup and notebooks"),
        ("city", "Smart City Problem Solver", "Design a computer solution for everyday services.", "Computer applications and IPO"),
    ],
    2: [
        ("tallest", "Tallest Student Detective", "Find the tallest student using a comparison algorithm.", "Comparison algorithm"),
        ("algorithm", "Algorithm Architect", "Put everyday tasks into a precise, executable order.", "Step-by-step instructions"),
        ("coin", "Defective Coin Lab", "Use logical comparisons to identify an unusual coin.", "Logical problem solving"),
        ("search", "Treasure Number Search", "Find a target efficiently in a collection of numbers.", "Searching"),
        ("route", "School Bus Route Planner", "Plan a route using clear steps and comparisons.", "Problem decomposition"),
    ],
    3: [
        ("binary", "Binary Number Converter", "Convert numbers into binary representation.", "Binary numbers"),
        ("place", "Place-Value Builder", "Explore place value in positional number systems.", "Number systems"),
        ("hex", "Hexadecimal Code Breaker", "Read and convert hexadecimal values.", "Hexadecimal"),
        ("range", "Bit-Budget Challenge", "Understand the range supported by a fixed number of bits.", "Data representation"),
        ("python", "Python Integer Arcade", "Practise integer operations in Python.", "Integers"),
    ],
    4: [
        ("fraction", "Fraction-to-Binary Lab", "Explore how fractional values are represented.", "Binary fractions"),
        ("precision", "Floating-Point Detective", "Investigate precision and floating-point behaviour.", "Floating-point numbers"),
        ("rounding", "Rounding and Measurement Shop", "Apply rounding to practical measurements.", "Rounding"),
        ("operators", "Expression Race", "Evaluate expressions using Python operators.", "Operators and precedence"),
        ("functions", "Math Function Mission", "Use mathematical functions to solve problems.", "Mathematical functions"),
    ],
    5: [
        ("variables", "Variable Assignment Relay", "Practise assigning and updating variables.", "Variables"),
        ("names", "Variable Name Inspector", "Identify valid and meaningful Python names.", "Identifiers"),
        ("keywords", "Keyword Security Gate", "Recognise reserved Python keywords.", "Keywords"),
        ("boolean", "True or False Arena", "Evaluate Boolean values and conditions.", "Boolean values"),
        ("logic", "Logic Gate Puzzle", "Solve problems using logical operators.", "Logical operators"),
    ],
    6: [
        ("string-sleuth", "String Sleuth", "Decode messages and inspect characters.", "Characters and strings"),
        ("slice-chef", "String Slice Chef", "Cut names and words into useful pieces.", "String slicing"),
        ("list-market", "List Market Manager", "Manage collections of items using lists.", "Lists"),
        ("index-treasure", "Index Treasure Hunt", "Find values using indexes.", "Indexing"),
        ("array-lab", "NumPy Array Lab", "Explore numerical arrays.", "Arrays"),
    ],
    7: [
        ("sequence-builder", "Sequence Builder", "Build sequences using Python statements.", "Sequence"),
        ("if-else-city", "If-Else City Controller", "Control city services using conditions.", "Conditional statements"),
        ("loop-counter", "Loop Counter Challenge", "Repeat actions and track loop counts.", "Loops"),
        ("range-rally", "Range Rally", "Generate sequences using range().", "range()"),
        ("debug-loop", "Debug the Loop", "Find and correct loop logic errors.", "Loop debugging"),
    ],
    8: [
        ("function-factory", "Function Factory", "Create reusable functions.", "Functions"),
        ("parameter-puzzle", "Parameter Puzzle", "Pass information into functions.", "Parameters"),
        ("return-vs-print", "Return or Print?", "Distinguish returned values from printed output.", "Return values"),
        ("recursion-stairs", "Recursive Staircase", "Understand a problem solved recursively.", "Recursion"),
        ("fibonacci-workshop", "Fibonacci Workshop", "Generate and inspect Fibonacci sequences.", "Recursive and iterative logic"),
    ],
    9: [
        ("prime-detective", "Prime Number Detective", "Identify prime numbers.", "Prime numbers"),
        ("factor-hunter", "Factor Hunter", "Find factors of integers.", "Factors"),
        ("search-sprint", "Search Sprint", "Compare search strategies.", "Searching algorithms"),
        ("sorting-studio", "Sorting Studio", "Arrange data using sorting strategies.", "Sorting algorithms"),
        ("algorithm-choice", "Algorithm Choice Challenge", "Choose an appropriate algorithm for a task.", "Algorithm selection"),
    ],
    10: [
        ("file-detective", "File Detective", "Choose the right file operation for a real task.", "Persistent storage"),
        ("mode-match", "File Mode Match", "Select file modes for different situations.", "File modes"),
        ("read-race", "Read Race", "Read file content efficiently.", "Reading files"),
        ("write-workshop", "Write Workshop", "Write and append information safely.", "Writing files"),
        ("file-path-puzzle", "File Path Puzzle", "Solve common file path problems.", "File paths"),
    ],
    11: [
        ("power-tower", "Power Tower", "Use exponentiation to solve numerical problems.", "Powers"),
        ("logarithm-lab", "Logarithm Lab", "Explore logarithmic calculations.", "Logarithms"),
        ("expression-builder", "Expression Builder", "Construct mathematical expressions in Python.", "Expressions"),
        ("math-function-market", "Math Function Market", "Select mathematical functions for a task.", "Math functions"),
        ("budget-algebra", "Budget Algebra Challenge", "Solve budget problems using algebra.", "Algebra"),
    ],
    12: [
        ("turtle-driver", "Turtle Driver", "Control turtle movement using Python.", "Turtle graphics"),
        ("polygon-builder", "Polygon Builder", "Draw polygons using angles and repetition.", "Polygons"),
        ("coordinate-quest", "Coordinate Quest", "Use coordinates to position shapes.", "Coordinates"),
        ("area-perimeter", "Area and Perimeter Arena", "Calculate areas and perimeters.", "Geometry"),
        ("pattern-studio", "Geometry Pattern Studio", "Create patterns using geometric rules.", "Patterns"),
    ],
    13: [
        ("function-blueprint", "Function Blueprint", "Design functions for clear tasks.", "Function design"),
        ("parameter-passport", "Parameter Passport", "Pass arguments into functions.", "Parameters"),
        ("return-race", "Return Value Race", "Use return values in a program.", "Return values"),
        ("scope-detective", "Scope Detective", "Find where a variable can be accessed.", "Variable scope"),
        ("function-toolbox", "Function Toolbox", "Choose reusable functions for everyday tasks.", "Reusable functions"),
    ],
    14: [
        ("error-classifier", "Error Classifier", "Identify syntax, runtime and logical errors.", "Types of errors"),
        ("try-except-rescue", "Try-Except Rescue", "Choose the correct exception-handling structure.", "try and except"),
        ("exception-match", "Exception Match-Up", "Match common problems to exception types.", "Built-in exceptions"),
        ("finally-station", "Finally Station", "Understand cleanup and deliberate exception raising.", "finally and raise"),
        ("debugging-clinic", "Debugging Clinic", "Choose safe fixes instead of hiding problems.", "Debugging"),
    ],
    15: [
        ("record-keeper", "Record Keeper", "Manage a simple student record file.", "File handling"),
        ("line-by-line", "Line-by-Line Challenge", "Process a large file one line at a time.", "File iteration"),
        ("safe-file-manager", "Safe File Manager", "Prevent accidental overwrites and resource leaks.", "File modes and context managers"),
        ("data-report", "Data Report Builder", "Count lines and characters to make a mini report.", "File processing"),
        ("file-troubleshooter", "File Troubleshooter", "Solve common file path and input/output problems.", "Robust file I/O"),
    ],
    16: [
        ("module-detective", "Module Detective", "Identify modules and their purpose.", "Modules and code reuse"),
        ("import-express", "Import Express", "Choose how to import Python modules.", "Import statements"),
        ("math-toolbox", "Math Toolbox", "Reuse functions from the math module.", "Standard library"),
        ("random-game-lab", "Random Game Lab", "Use random values in a small game.", "Random module"),
        ("package-architect", "Package Architect", "Arrange reusable code into packages.", "Packages"),
    ],
    17: [
        ("class-blueprint", "Class Blueprint Studio", "Design a class for a real-world object.", "Classes"),
        ("student-object-lab", "Student Object Lab", "Create and use student objects.", "Objects and attributes"),
        ("method-mission", "Method Mission", "Use methods to define object behaviour.", "Methods"),
        ("inheritance-tree", "Inheritance Tree", "Explore relationships between classes.", "Inheritance"),
        ("oop-design-challenge", "Everyday OOP Design Challenge", "Design an object-oriented solution.", "Object-oriented design"),
    ],
}


class Command(BaseCommand):
    help = "Create or update the 85 Python learning game catalogue records."

    def add_arguments(self, parser):
        parser.add_argument(
            "--learning-area",
            default="Python Programming",
            help="LearningArea name to use when locating chapters (default: Python Programming).",
        )
        parser.add_argument(
            "--course-title",
            default="Python Programming for School Students",
            help="Exact course title to use (default: Python Programming for School Students).",
        )
        parser.add_argument(
            "--include-unpublished",
            action="store_true",
            help="Allow chapters that are not published.",
        )

    @transaction.atomic
    def handle(self, *args, **options):
        area_name = options["learning_area"]
        course_title = options["course_title"]
        try:
            area = LearningArea.objects.get(name__iexact=area_name)
        except LearningArea.DoesNotExist as exc:
            raise CommandError(
                f'Learning area "{area_name}" was not found. '
                "Pass --learning-area with the exact LearningArea name."
            ) from exc

        created = updated = skipped = 0
        for chapter_number, entries in GAMES.items():
            chapters = Chapter.objects.filter(
                course__learning_area=area,
                course__title__iexact=course_title,
                chapter_number=chapter_number,
                archived=False,
            )
            if not options["include_unpublished"]:
                chapters = chapters.filter(published=True)
            chapters = list(chapters.distinct().prefetch_related("topics"))

            if len(chapters) != 1:
                self.stderr.write(
                    self.style.WARNING(
                        f"Chapter {chapter_number}: expected one matching chapter, "
                        f"found {len(chapters)}; skipping its {len(entries)} games."
                    )
                )
                skipped += len(entries)
                continue

            chapter = chapters[0]
            topic = next((item for item in chapter.topics.all() if not item.archived), None)
            if topic is None:
                self.stderr.write(
                    self.style.WARNING(
                        f"Chapter {chapter_number}: no active topic found; skipping {len(entries)} games."
                    )
                )
                skipped += len(entries)
                continue

            for game_id, title, description, skill in entries:
                game_key = f"python-ch{chapter_number}-{game_id}"
                game, was_created = GameActivity.objects.update_or_create(
                    game_key=game_key,
                    defaults={
                        "topic": topic,
                        "title": title,
                        "description": f"{description} Learning focus: {skill}.",
                        "game_type": "interactive",
                        "version": 1,
                        "configuration": {
                            "catalogue_source": "frontend",
                            "chapter_number": chapter_number,
                            "legacy_game_id": game_id,
                            "skill": skill,
                        },
                        "order": entries.index((game_id, title, description, skill)) + 1,
                        "published": True,
                        "archived": False,
                    },
                )
                if was_created:
                    created += 1
                else:
                    updated += 1

        total = created + updated
        self.stdout.write(
            self.style.SUCCESS(
                f"Python game catalogue sync complete: {created} created, "
                f"{updated} updated, {skipped} skipped, {total} processed."
            )
        )
        if skipped:
            self.stderr.write(
                self.style.WARNING(
                    "Some chapters were skipped. Check LearningArea and chapter publication "
                    "state, then rerun with --include-unpublished if appropriate."
                )
            )
