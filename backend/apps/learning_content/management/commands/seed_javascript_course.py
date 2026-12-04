from django.core.management.base import BaseCommand
from django.db import transaction

from apps.learning_content.models import (
    Chapter, CodingChallenge, Course, Flashcard, LearningArea,
    LearningMaterial, Question, Topic,
)

# Each chapter contains short lessons, revision cards and multiple-choice practice.
CURRICULUM = [
("Introduction to JavaScript", "Understand JavaScript and how it adds behaviour to websites.", [
("What is JavaScript?", "JavaScript is a programming language used to make webpages interactive. It can respond to user actions, update page content and communicate with web services.", "console.log('Hello, JavaScript!');"),
("HTML, CSS and JavaScript", "HTML describes page structure, CSS controls presentation, and JavaScript adds behaviour. These technologies work together in a browser.", "// HTML: structure\n// CSS: presentation\n// JavaScript: behaviour"),
("Running JavaScript", "A browser can run JavaScript in a script element or a separate .js file. The console.log function displays information in the developer console.", "<script>\n  console.log('My first program');\n</script>")],
[("What is JavaScript used for?", "To add behaviour and interactivity to webpages."),("Which function writes a message to the console?", "console.log()."),("Which file extension is commonly used for JavaScript files?", ".js.")],
[("What does JavaScript add to a webpage?", "Interactivity and behaviour", ["Page structure only","Styles only","Database tables"]),("Which command prints a value in the console?", "console.log()", ["print()","echo()","writeLine()"]),("What is the usual JavaScript file extension?", ".js", [".html",".css",".java"])]),
("JavaScript Syntax and Statements", "Learn statements, comments, case sensitivity and basic syntax.", [
("Statements and semicolons", "A statement is an instruction executed by JavaScript. Semicolons can mark the end of statements. Consistent formatting makes code easier to read.", "let score = 10;\nconsole.log(score);"),
("Comments", "Use // for a single-line comment and /* ... */ for a multi-line comment. Comments explain code and are not executed.", "// This is a comment\n/* This is also a comment */\nconsole.log('Ready');"),
("Case sensitivity", "JavaScript is case-sensitive. userName and username are different identifiers. Use consistent naming such as camelCase for variables and functions.", "let userName = 'Ravi';\nconsole.log(userName);")],
[("Which symbol starts a single-line comment?", "//"),("Is JavaScript case-sensitive?", "Yes."),("What is camelCase?", "A naming style where later words begin with capital letters.")],
[("Which syntax creates a single-line comment?", "//", ["<!-- -->","#","**"]),("Are total and Total the same identifier?", "No", ["Yes","Only in browsers","Only for numbers"]),("Which is a valid camelCase name?", "studentAge", ["Student age","student-age","student_age"])]),
("Variables and Constants", "Store values using let, const and (legacy) var.", [
("Declaring variables", "Use let when a variable may be reassigned. Give variables meaningful names and initialise them with values when possible.", "let score = 0;\nscore = score + 5;\nconsole.log(score);"),
("Constants with const", "Use const for a binding that should not be reassigned. A const variable must be given a value when it is declared.", "const schoolName = 'Green Valley';\nconsole.log(schoolName);"),
("Choosing names", "Variable names can contain letters, digits, underscores and dollar signs, but cannot start with a digit. Names are case-sensitive and should describe their purpose.", "let studentCount = 30;\nlet totalMarks = 450;")],
[("Which keyword declares a reassignable block-scoped variable?", "let"),("Can a const binding be reassigned?", "No."),("Can a variable name begin with a digit?", "No.")],
[("Which keyword is normally used for a value that will be reassigned?", "let", ["const","return","if"]),("Which declaration requires an initial value?", "const", ["let","var","function"]),("Which is a valid identifier?", "totalMarks", ["2marks","total marks","let"])]),
("Data Types and Type Conversion", "Explore strings, numbers, booleans, null, undefined and conversions.", [
("Primitive data types", "Common primitive types include string, number, boolean, undefined, null, bigint and symbol. Use typeof to inspect many values.", "let name = 'Mina';\nlet age = 14;\nlet passed = true;\nconsole.log(typeof age);"),
("Strings and numbers", "Strings represent text and are written with quotes or backticks. Numbers represent numeric values. Convert carefully before doing arithmetic.", "let city = 'Delhi';\nlet temperature = 32;\nconsole.log(city, temperature);"),
("Type conversion", "Number() converts suitable values to numbers, String() converts values to text, and Boolean() converts values to true or false.", "let input = '25';\nlet age = Number(input);\nconsole.log(age + 5);")],
[("Which type represents true or false?", "boolean"),("Which operator reports a value's type?", "typeof"),("Which function converts a suitable string to a number?", "Number().")],
[("Which is a boolean value?", "true", ["'true'","1","'false'"]),("What does typeof report?", "The type of a value", ["The value's length","The variable name","The value's position"]),("Which converts '42' to a number?", "Number('42')", ["String('42')","Boolean('42')","typeof('42')"])]),
("Operators and Expressions", "Use arithmetic, assignment, comparison and logical operators.", [
("Arithmetic operators", "JavaScript supports addition +, subtraction -, multiplication *, division /, remainder % and exponentiation **.", "let total = 12 + 8;\nlet remainder = 17 % 5;\nconsole.log(total, remainder);"),
("Assignment and comparison", "The = operator assigns a value. Use === to compare value and type, and !== to test strict inequality.", "let age = 14;\nconsole.log(age === 14);"),
("Logical operators", "The && operator means AND, || means OR, and ! means NOT. They combine or reverse boolean conditions.", "let hasID = true;\nlet age = 16;\nconsole.log(hasID && age >= 18);")],
[("Which operator calculates a remainder?", "%"),("Which operator checks strict equality?", "==="),("Which logical operator means AND?", "&&")],
[("What is 17 % 5?", "2", ["3","5","12"]),("Which operator compares value and type?", "===", ["=","==","!="]),("Which operator means logical OR?", "||", ["&&","!","%"])]),
("Decision Making: if, else and switch", "Make programs choose actions based on conditions.", [
("if and else", "An if statement runs a block when its condition is true. An else block runs when the condition is false.", "let marks = 72;\nif (marks >= 40) {\n  console.log('Pass');\n} else {\n  console.log('Try again');\n}"),
("else if", "Use else if to test several conditions in order. The first matching branch runs.", "let score = 85;\nif (score >= 90) console.log('A');\nelse if (score >= 75) console.log('B');\nelse console.log('C');"),
("switch statement", "A switch statement compares one expression with several case values. Use break to leave a case when appropriate and default for no match.", "let day = 2;\nswitch (day) {\n  case 1: console.log('Monday'); break;\n  case 2: console.log('Tuesday'); break;\n  default: console.log('Other day');\n}")],
[("Which keyword starts a condition?", "if"),("Which branch runs when an if condition is false and no else if matches?", "else"),("Which keyword provides the fallback case in switch?", "default")],
[("Which keyword begins a conditional statement?", "if", ["for","case","when"]),("Which keyword handles the remaining condition?", "else", ["then","otherwise","next"]),("Which keyword is used for the fallback in switch?", "default", ["finally","fallback","else if"])]),
("Loops and Repetition", "Repeat instructions with for, while and do...while loops.", [
("for loop", "A for loop is useful when the number of repetitions is known. It has an initialisation, a condition and an update expression.", "for (let i = 1; i <= 5; i++) {\n  console.log(i);\n}"),
("while loop", "A while loop repeats while its condition remains true. Update the condition inside the loop to avoid an infinite loop.", "let count = 3;\nwhile (count > 0) {\n  console.log(count);\n  count--;\n}"),
("break and continue", "break exits the nearest loop. continue skips the rest of the current iteration and moves to the next one.", "for (let i = 1; i <= 5; i++) {\n  if (i === 3) continue;\n  console.log(i);\n}")],
[("Which loop has initialisation, condition and update parts?", "for"),("Which keyword exits a loop?", "break"),("Which keyword skips to the next iteration?", "continue")],
[("Which loop is commonly used for a counted repetition?", "for", ["switch","if","try"]),("Which statement exits a loop?", "break", ["skip","stop","return-all"]),("What does continue do?", "Skips to the next iteration", ["Ends the program","Exits the loop","Restarts the browser"])]),
("Functions", "Create reusable blocks of code with parameters and return values.", [
("Declaring a function", "A function groups instructions that can be called by name. Use function followed by a name, parentheses and a block.", "function greet() {\n  console.log('Hello!');\n}\ngreet();"),
("Parameters and arguments", "Parameters are names in a function definition. Arguments are the values supplied when the function is called.", "function greet(name) {\n  console.log('Hello, ' + name);\n}\ngreet('Asha');"),
("Return values and arrow functions", "return sends a value back to the caller. Arrow functions provide a concise function syntax and are commonly used in modern JavaScript.", "const add = (a, b) => a + b;\nlet result = add(4, 6);\nconsole.log(result);")],
[("Which keyword declares a traditional function?", "function"),("Which keyword sends a value back from a function?", "return"),("What are arguments?", "Values passed to a function call.")],
[("Which keyword declares a function?", "function", ["def","func","method"]),("Which keyword returns a result?", "return", ["send","yield","break"]),("In add(2, 3), what are 2 and 3?", "Arguments", ["Parameters","Function names","Properties"])]),
("Arrays", "Store and work with ordered collections of values.", [
("Creating arrays", "An array stores multiple values in an ordered collection. Create one with square brackets and access items using zero-based indexes.", "const subjects = ['Maths', 'Science', 'English'];\nconsole.log(subjects[0]);"),
("Array length and updates", "The length property gives the number of items. Assign to an index to update an existing element.", "const marks = [70, 80, 90];\nmarks[1] = 85;\nconsole.log(marks.length);"),
("Useful array methods", "push adds an item to the end, pop removes the last item, and includes checks whether an array contains a value.", "const fruits = ['apple', 'mango'];\nfruits.push('banana');\nconsole.log(fruits.includes('mango'));")],
[("What is the index of the first array item?", "0"),("Which property gives the number of array items?", "length"),("Which method adds an item to the end?", "push()")],
[("What is the first index in an array?", "0", ["1","-1","The array length"]),("Which property gives array size?", "length", ["size","count","index"]),("Which method adds an item at the end?", "push()", ["pop()","shift()","slice()"])]),
("Strings and String Methods", "Work with text, template literals and common string methods.", [
("String basics", "A string is a sequence of characters. Strings can use single quotes, double quotes or backticks.", "let language = 'JavaScript';\nconsole.log(language.length);"),
("Accessing and changing text", "Use indexes to read characters. Strings are immutable, so methods return new strings rather than changing the original.", "let word = 'school';\nconsole.log(word[0]);\nconsole.log(word.toUpperCase());"),
("Template literals", "Template literals use backticks and allow expressions inside ${...}. They make it easier to combine text and values.", "let name = 'Riya';\nlet score = 95;\nconsole.log(` ${name} scored ${score} `);")],
[("Which property gives the number of characters in a string?", "length"),("Which method converts text to uppercase?", "toUpperCase()"),("Which characters wrap a template literal?", "Backticks.")],
[("Which property gives string length?", "length", ["size","count()","width"]),("Which method changes text to uppercase?", "toUpperCase()", ["upper()","capital()","toCaps()"]),("Which delimiter is used for template literals?", "Backticks", ["Single quotes","Parentheses","Square brackets"])]),
("Objects and Properties", "Represent related information using objects and key-value pairs.", [
("Creating objects", "An object stores related data as key-value pairs. Properties can be read with dot notation or bracket notation.", "const student = { name: 'Aman', grade: 8 };\nconsole.log(student.name);"),
("Updating object properties", "Assign a new value to a property to update it. You can also add a new property by assigning to a new key.", "const book = { title: 'Science' };\nbook.pages = 120;\nbook.title = 'Physics';"),
("Methods in objects", "An object method is a function stored as a property. It can use this to refer to the object in which the method is called.", "const person = { name: 'Neha', greet() { return 'Hi ' + this.name; } };\nconsole.log(person.greet());")],
[("How are object values stored?", "As key-value pairs."),("Which notation reads student.name?", "Dot notation."),("Which keyword can refer to the current object in a method?", "this")],
[("Which brackets create an object literal?", "Curly braces {}", ["Square brackets []","Parentheses ()","Angle brackets <>"]),("How do you read a property named age?", "person.age", ["person->age","person(age)","person#age"]),("Which keyword refers to the current object context?", "this", ["self","current","that"])]),
("DOM and Webpage Interaction", "Select and update webpage elements with the Document Object Model.", [
("What is the DOM?", "The Document Object Model represents an HTML page as a tree of objects. JavaScript can use the DOM to read and change page content and structure.", "console.log(document.title);"),
("Selecting elements", "getElementById selects an element by its id. querySelector selects the first element matching a CSS selector.", "const heading = document.getElementById('heading');\nconst firstButton = document.querySelector('button');"),
("Changing webpage content", "textContent changes an element's text. classList can add or remove CSS classes. Use safe text APIs when displaying user-provided text.", "const message = document.querySelector('#message');\nif (message) message.textContent = 'Welcome!';")],
[("What does DOM stand for?", "Document Object Model."),("Which method selects an element by its id?", "getElementById()"),("Which property changes an element's text content?", "textContent")],
[("What does DOM stand for?", "Document Object Model", ["Data Object Model","Display Order Method","Document Output Mode"]),("Which method selects by element id?", "getElementById()", ["getByClass()","queryId()","selectId()"]),("Which property sets plain text inside an element?", "textContent", ["innerStyle","cssText","htmlFile"])]),
("Events and Mini Project", "Respond to user actions and combine JavaScript skills in a mini project.", [
("What are events?", "An event is an action or occurrence such as a click, key press or page load. JavaScript can listen for events and run a function in response.", "button.addEventListener('click', function () {\n  console.log('Button clicked');\n});"),
("Event listeners", "addEventListener attaches a function to an event. It keeps behaviour separate from HTML markup and can be used for clicks, input and keyboard events.", "const button = document.querySelector('#greet');\nbutton?.addEventListener('click', () => {\n  alert('Hello!');\n});"),
("Mini project: interactive counter", "Build a counter with a number display and buttons. Select the elements, store the count in a variable and update the display when a button is clicked.", "let count = 0;\nconst output = document.querySelector('#count');\ndocument.querySelector('#add')?.addEventListener('click', () => {\n  count++;\n  if (output) output.textContent = String(count);\n});")],
[("Which method registers an event handler?", "addEventListener()"),("Which event is commonly used for a mouse click?", "click"),("What does an event listener run when its event occurs?", "A callback function.")],
[("Which method attaches an event listener?", "addEventListener()", ["attachEventNow()","onEvent()","listenTo()"]),("Which event represents a mouse click?", "click", ["hover","pressKey","submitText"]),("What function is supplied to an event listener?", "Callback function", ["Constructor","Loop","Property"])]),
]

class Command(BaseCommand):
    help = "Create or update the beginner JavaScript course and its learning activities."

    @transaction.atomic
    def handle(self, *args, **options):
        area, _ = LearningArea.objects.update_or_create(
            name="Web Development",
            defaults={"description": "Learn how websites are structured and built.", "icon": "🌐", "order": 2, "published": True, "archived": False},
        )
        course, _ = Course.objects.update_or_create(
            learning_area=area,
            title="JavaScript for School Students",
            defaults={"description": "A beginner-friendly, chapter-wise introduction to JavaScript programming and interactive webpages.", "target_grade": "6-12", "difficulty": Course.Difficulty.BEGINNER, "order": 3, "published": True, "archived": False},
        )
        lesson_count = card_count = question_count = 0
        for number, (title, description, lessons, cards, questions) in enumerate(CURRICULUM, start=1):
            chapter, _ = Chapter.objects.update_or_create(
                course=course, chapter_number=number,
                defaults={"title": title, "description": description, "order": number, "published": True, "archived": False},
            )
            topic, _ = Topic.objects.update_or_create(
                chapter=chapter, title=title,
                defaults={"description": description, "order": 1, "published": True, "archived": False},
            )
            for order, (lesson_title, body, code) in enumerate(lessons, start=1):
                LearningMaterial.objects.update_or_create(
                    topic=topic, title=lesson_title,
                    defaults={"material_type": "code_example" if code else "explanation", "content": body, "code": code, "difficulty": LearningMaterial.Difficulty.BEGINNER, "order": order, "published": True, "archived": False},
                )
                lesson_count += 1
            for order, (question, answer) in enumerate(cards, start=1):
                Flashcard.objects.update_or_create(
                    topic=topic, question=question,
                    defaults={"answer": answer, "hint": "Try to explain this concept in your own words.", "order": order, "published": True, "archived": False},
                )
                card_count += 1
            for order, (question, answer, distractors) in enumerate(questions, start=1):
                Question.objects.update_or_create(
                    topic=topic, question_text=question,
                    defaults={
                        "question_type": Question.QuestionType.MCQ,
                        "options": [answer] + distractors,
                        "correct_answer": {"answer": answer},
                        "explanation": answer,
                        "difficulty": Question.Difficulty.BEGINNER,
                        "default_marks": 1,
                        "published": True,
                        "archived": False,
                    },
                )
                question_count += 1
            CodingChallenge.objects.update_or_create(
                topic=topic, title=f"JavaScript challenge: {title}",
                defaults={
                    "problem_statement": f"Write a small JavaScript program demonstrating the chapter topic: {title}. Use clear variable names, add comments where useful, and show the result with console.log().",
                    "input_description": "No input is required unless you choose to add it.",
                    "output_description": "A working JavaScript example with a clear console output.",
                    "starter_code": "// Write your JavaScript below\nconsole.log('My JavaScript challenge');",
                    "hints": ["Break the task into small steps.", "Use the syntax shown in the lesson examples.", "Test your result with console.log()."],
                    "test_cases": [],
                    "difficulty": "beginner",
                    "order": 1,
                    "published": True,
                    "archived": False,
                },
            )
        self.stdout.write(self.style.SUCCESS(
            f"JavaScript course ready: {len(CURRICULUM)} chapters, {lesson_count} lessons, "
            f"{card_count} flashcards, {question_count} MCQs and {len(CURRICULUM)} challenges."
        ))
