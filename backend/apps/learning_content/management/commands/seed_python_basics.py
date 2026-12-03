from django.core.management.base import BaseCommand
from django.db import transaction

from apps.learning_content.models import (
    Chapter, Course, Flashcard, LearningArea, LearningMaterial, PracticeExercise, Topic,
)


# Curated, beginner-first Python curriculum. Re-running this command updates the
# named curriculum records without duplicating chapters, topics, lessons or cards.
CURRICULUM = [
    {
        "title": "Python setup & running code",
        "description": "Set up a Python workspace and understand how a program is written and executed.",
        "learn": [
            ("What is Python?", "Python is a general-purpose programming language. A program is a sequence of instructions that a computer follows. Python is popular because its syntax is readable and it is used for automation, websites, data analysis, artificial intelligence and education.\n\nA Python source file usually ends in .py. The Python interpreter reads the instructions and executes them. Think of the editor as the notebook in which you write instructions and the interpreter as the reader that carries them out.", "text", ""),
            ("Choose an editor and run a program", "An IDE or code editor helps you write and manage code. Examples include IDLE, Thonny and Visual Studio Code. For a first lesson, use an editor that clearly shows the code and its output.\n\nSave a file as hello.py. Open a terminal in the folder containing the file and run: python hello.py. On some systems the command is python3 hello.py. You can also use the editor's Run button. The output appears in a shell, terminal or output panel.", "explanation", ""),
            ("Comments and indentation", "A comment begins with #. Python ignores the comment when executing the program. Comments explain why code exists; use them to clarify a decision, not to repeat every line.\n\nIndentation means spaces at the beginning of a line. Python uses indentation to group statements into blocks. Use four spaces for each indentation level and be consistent. Unlike some languages, indentation is part of Python's syntax.", "syntax", "# This is a comment\nprint(\"Hello, Python!\")\n\nif True:\n    print(\"This line is indented inside the block\")"),
            ("Common mistakes and first checklist", "Check that the file is saved with a .py extension, that you are running the correct file, and that the terminal is in the correct folder. A missing colon after a block header or inconsistent indentation can cause an error.\n\nFirst-program checklist: write one instruction, save the file, run it, read the output, then change one thing and run it again. Errors are useful messages that help you locate what needs fixing.", "common_mistakes", ""),
        ],
        "practice": [
            {
                "title": "1. Run your first Python instruction",
                "instructions": "Write a Python instruction that displays the message Hello, Python! exactly as shown. Use print() and put the message inside quotation marks.",
                "starter_code": "# Write your print() instruction below\n",
                "expected_output": "Hello, Python!",
                "test_cases": [{"input": "", "expected_output": "Hello, Python!\\n"}],
                "difficulty": "beginner",
            },
            {
                "title": "2. Display two lines",
                "instructions": "Display your name on the first line and your school name on the second line. Use one print() instruction for each line. You may replace the sample values.",
                "starter_code": "print(\"Asha\")\nprint(\"Demo Public School\")",
                "expected_output": "Asha\\nDemo Public School",
                "test_cases": [{"input": "", "expected_output": "Asha\\nDemo Public School\\n"}],
                "difficulty": "beginner",
            },
            {
                "title": "3. Add a helpful comment",
                "instructions": "The program should display Learning Python is fun. Add a comment on the first line explaining what the program does. A comment starts with # and does not appear in the output.",
                "starter_code": "# Add your comment here\nprint(\"Learning Python is fun\")",
                "expected_output": "Learning Python is fun",
                "test_cases": [{"input": "", "expected_output": "Learning Python is fun\\n"}],
                "difficulty": "beginner",
            },
            {
                "title": "4. Fix the indentation",
                "instructions": "This program has an indentation problem. Fix it so the print() instruction is inside the if block. Keep four spaces before print().",
                "starter_code": "if True:\\nprint(\"Indentation fixed!\")",
                "expected_output": "Indentation fixed!",
                "test_cases": [{"input": "", "expected_output": "Indentation fixed!\\n"}],
                "difficulty": "beginner",
            },
            {
                "title": "5. Change the message",
                "instructions": "Change the message in the print() instruction so the program displays your own positive Python learning message. Check that the output matches your message.",
                "starter_code": "print(\"I can learn Python step by step!\")",
                "expected_output": "I can learn Python step by step!",
                "test_cases": [{"input": "", "expected_output": "I can learn Python step by step!\\n"}],
                "difficulty": "beginner",
            },
            {
                "title": "6. Write a tiny two-instruction program",
                "instructions": "Write a comment that says # My first program. Then write a print() instruction that displays I wrote this program. Your output should contain only the message, not the comment.",
                "starter_code": "# My first program\n# Write your print() instruction below",
                "expected_output": "I wrote this program.",
                "test_cases": [{"input": "", "expected_output": "I wrote this program.\\n"}],
                "difficulty": "beginner",
            },
        ],
        "cards": [
            ("What does the Python interpreter do?", "It reads Python instructions and executes them."),
            ("What file extension is commonly used for Python source files?", ".py"),
            ("How do you write a single-line comment in Python?", "Begin the comment with the # symbol."),
            ("How many spaces are commonly used for one indentation level?", "Four spaces."),
            ("What command commonly runs a file named hello.py?", "python hello.py (or python3 hello.py on some systems)."),
            ("Is indentation only for visual neatness in Python?", "No. Indentation defines code blocks and is part of Python syntax."),
        ],
    },
    {
        "title": "Input and output",
        "description": "Display information with print() and receive keyboard input with input().",
        "learn": [
            ("Output with print()", "The print() function displays information. You can print text, numbers, variables and several values together. Text must be placed inside quotation marks. Values separated by commas are displayed with spaces between them by default.\n\nThe sep parameter changes the separator and end changes what is printed after the values. These options are useful when formatting simple output.", "explanation", ""),
            ("Input with input()", "The input() function displays an optional prompt and waits for the user to type something. When the user presses Enter, input() returns the entered value as a string. Even if the user types 25, the result is text until you convert it.\n\nStore the result in a variable so that the program can use it later. A clear prompt tells the user exactly what to enter.", "syntax", "name = input(\"What is your name? \")\nprint(\"Hello,\", name)"),
            ("Convert input before doing arithmetic", "Use int() when the user enters a whole number and float() when a decimal value is allowed. For example, age = int(input(\"Age: \")) converts the typed text into an integer. Invalid text such as 'hello' cannot be converted to an integer and raises ValueError.\n\nUse conversion only when the next operation needs a number. Keep text as a string when you are displaying or joining words.", "code_example", "first = int(input(\"First number: \"))\nsecond = int(input(\"Second number: \"))\nprint(\"Total:\", first + second)"),
            ("Common mistakes", "A common mistake is adding two input() results directly and expecting arithmetic. If the user enters 2 and 3, the strings can join to form '23'. Convert them with int() or float() first.\n\nAnother mistake is forgetting quotation marks around a prompt or text value. Remember: print() sends information out; input() receives text from the user.", "common_mistakes", ""),
        ],
        "cards": [
            ("Which function displays output on the screen?", "print()"),
            ("Which function waits for the user to type a response?", "input()"),
            ("What data type does input() return?", "str (a string), even when the user types digits."),
            ("How do you convert typed whole-number text to an integer?", "Use int(), for example int(input('Age: '))."),
            ("What is printed by print('A', 'B') by default?", "A B (the values are separated by a space)."),
            ("Why can input('Number: ') + input('Number: ') produce an unexpected result?", "Both results are strings, so + joins the text instead of adding numbers."),
        ],
    },
    {
        "title": "Variables & naming rules",
        "description": "Store values in named variables and follow Python's naming conventions.",
        "learn": [
            ("A variable is a name for a value", "A variable is a label that refers to a value stored while a program runs. The assignment operator = binds the name on the left to the value on the right. It does not mean mathematical equality.\n\nA variable can be assigned a new value later. Python determines the type from the value assigned; you do not need to declare the type first.", "explanation", ""),
            ("Create and update variables", "Use a meaningful name that explains what the value represents. For example, student_name is clearer than x when storing a student's name. Assignment can store text, numbers, Boolean values and other objects.\n\nThe right-hand side is evaluated first. In score = score + 5, Python reads the old score, adds five and stores the new result under the same name.", "code_example", "student_name = \"Asha\"\nscore = 10\nscore = score + 5\nprint(student_name, score)"),
            ("Naming rules and conventions", "A name may contain letters, digits and underscores, but it cannot begin with a digit. Names are case-sensitive: marks, Marks and MARKS are different names. Do not use Python keywords such as if, for, class or True as variable names.\n\nUse lowercase words separated by underscores for ordinary variables (snake_case), such as total_marks. Choose names that are descriptive but not unnecessarily long.", "key_points", ""),
            ("Assignment is not comparison", "A single = assigns a value. The == operator compares two values and produces True or False. This difference is important in conditions.\n\nAvoid unclear one-letter names except for short, conventional uses such as i in a small loop. A variable should make the program easier to understand.", "common_mistakes", ""),
        ],
        "cards": [
            ("What does the = symbol do in an assignment?", "It assigns the value on the right to the variable name on the left."),
            ("Are Python variable names case-sensitive?", "Yes. age and Age are different names."),
            ("Can a variable name begin with a digit?", "No. It may contain digits, but the first character cannot be a digit."),
            ("Which is the usual Python style: totalMarks or total_marks?", "total_marks (snake_case)."),
            ("What is the difference between = and ==?", "= assigns; == compares values."),
            ("Can if be used as a variable name?", "No. if is a reserved Python keyword."),
        ],
    },
    {
        "title": "Basic data types",
        "description": "Recognise integers, floating-point numbers, strings and Boolean values, and convert between types.",
        "learn": [
            ("Four foundational data types", "int represents whole numbers such as -3, 0 and 42. float represents numbers with a decimal part such as 3.5 or -0.25. str represents text such as 'Python'. bool represents one of two truth values: True or False.\n\nThe type of a value affects which operations make sense. Adding two numbers performs arithmetic; adding two strings joins their text.", "explanation", ""),
            ("Inspect a value with type()", "The type() function tells you the type of a value. You can use it while learning or debugging to check what a variable currently refers to. Python is dynamically typed, so a variable can later refer to a value of another type.\n\nBoolean values are written with capital first letters: True and False. They are not strings; do not put quotation marks around them unless you intentionally want text.", "code_example", "count = 12\nprice = 19.5\nname = \"Ravi\"\nis_ready = True\nprint(type(count))\nprint(type(price))\nprint(type(name))\nprint(type(is_ready))"),
            ("Type conversion (casting)", "int(value) converts a suitable value to an integer; float(value) converts to a floating-point number; str(value) creates text; bool(value) converts a value to a Boolean. Converting '12' to int works, but converting 'twelve' to int raises ValueError.\n\nConverting a float such as 4.9 to int removes the fractional part; it does not round to the nearest integer. Choose the conversion that matches the task.", "syntax", "whole = int(\"12\")\ndecimal = float(\"4.5\")\nlabel = str(whole)\nprint(whole, decimal, label)"),
            ("Common type mistakes", "Do not assume that digits typed through input() are already numeric. Check types when an expression behaves unexpectedly. Be careful when converting text that may contain spaces, letters or an empty value.\n\nUse meaningful names and keep track of whether a value represents a number or text. A phone number, for example, is often better stored as a string because you do not calculate with it and it may begin with zero.", "common_mistakes", ""),
        ],
        "cards": [
            ("Which type stores whole numbers?", "int"),
            ("Which type stores decimal numbers such as 2.75?", "float"),
            ("What are the two Boolean values?", "True and False."),
            ("What does type(3.5) report?", "float"),
            ("What happens when int(4.9) is evaluated?", "It produces 4; the fractional part is discarded."),
            ("Why is int('hello') invalid?", "The text 'hello' does not represent an integer, so Python raises ValueError."),
        ],
    },
    {
        "title": "Strings",
        "description": "Create, inspect, slice, format and transform text using Python strings.",
        "learn": [
            ("Creating strings", "A string is a sequence of characters. Write strings inside single quotes or double quotes. Triple quotes can hold text across multiple lines. Strings are immutable: methods and operations produce new strings rather than changing the original string in place.\n\nUse quotes consistently and choose the outer quote style that avoids unnecessary escaping inside the text.", "explanation", ""),
            ("Indexing and slicing", "String positions start at index 0. The first character is text[0], and text[-1] refers to the last character. Slicing uses text[start:stop]; the start position is included and the stop position is excluded.\n\nA slice can also include a step: text[::2] selects every second character. Leaving start or stop blank uses the beginning or end of the string. An index outside the valid range raises IndexError, while slices safely stop at the available boundary.", "code_example", "word = \"PYTHON\"\nprint(word[0])\nprint(word[-1])\nprint(word[1:4])\nprint(word[::-1])"),
            ("Useful string methods", "Common methods include lower(), upper(), title(), strip(), replace(), split(), join(), find() and startswith(). Methods such as lower() return a new string. strip() removes whitespace from both ends; split() separates a string into a list; join() combines strings using a chosen separator.\n\nMethod names are followed by parentheses. Some methods accept arguments, such as replace(old, new).", "syntax", "message = \"  Hello Python  \"\nclean = message.strip()\nprint(clean.lower())\nprint(clean.replace(\"Python\", \"World\"))\nprint(\"red,blue,green\".split(\",\"))"),
            ("f-strings and formatting", "An f-string begins with the letter f before the opening quote. Put variable names or expressions inside curly braces to insert their values into the text. f-strings are often clearer than joining many pieces with +.\n\nYou can control numeric formatting, for example f'{price:.2f}' displays two digits after the decimal point. Remember that braces inside an f-string have a special meaning.", "code_example", "name = \"Mira\"\nmarks = 92\nprint(f\"{name} scored {marks} marks.\")"),
            ("Common mistakes", "Remember that the first index is 0, not 1. The stop index in a slice is excluded. String methods do not modify the original string, so save the returned value if you need it.\n\nDo not confuse a string containing digits, such as '25', with the integer 25. Convert it before arithmetic.", "common_mistakes", ""),
        ],
        "cards": [
            ("What is the index of the first character in a Python string?", "0"),
            ("What does text[-1] select?", "The last character."),
            ("In text[2:5], is index 5 included?", "No. The stop index is excluded."),
            ("Are Python strings mutable?", "No. Strings are immutable."),
            ("Which method removes whitespace from both ends?", "strip()"),
            ("How do you insert a variable into an f-string?", "Place the variable expression inside curly braces, for example f'Hi {name}'."),
            ("What does 'a,b,c'.split(',') return?", "A list: ['a', 'b', 'c']."),
        ],
    },
    {
        "title": "Operators",
        "description": "Use arithmetic, comparison, logical, assignment and membership operators in expressions.",
        "learn": [
            ("Arithmetic operators", "The main arithmetic operators are + (addition), - (subtraction), * (multiplication), / (division), // (floor division), % (remainder) and ** (power). For example, 17 // 5 is 3 and 17 % 5 is 2.\n\nUse parentheses to make the intended order clear. Multiplication and division are evaluated before addition and subtraction unless parentheses change the order.", "syntax", "a = 17\nb = 5\nprint(a + b)\nprint(a / b)\nprint(a // b)\nprint(a % b)\nprint(2 ** 3)"),
            ("Comparison operators", "Comparison operators include ==, !=, <, >, <= and >=. They compare values and return True or False. Comparisons are used in conditions and can be combined with logical operators.\n\nDo not confuse == (comparison) with = (assignment). You can compare numbers, strings and other compatible values.", "explanation", ""),
            ("Logical and assignment operators", "and is True when both conditions are True. or is True when at least one condition is True. not reverses a Boolean result. Python evaluates logical expressions using short-circuit behaviour: it may not need to evaluate the second part.\n\nAugmented assignment such as +=, -=, *= and /= updates a variable using its existing value. For example, score += 2 is a shorter form of score = score + 2.", "code_example", "age = 14\nhas_permission = True\nprint(age >= 13 and has_permission)\nscore = 10\nscore += 5\nprint(score)"),
            ("Membership and precedence", "The in operator checks whether a value is present in a sequence or collection. not in checks that it is absent. For strings, membership checks for a substring; for lists, it checks for an element.\n\nOperator precedence determines which operation is evaluated first. Parentheses are the clearest way to communicate a complex expression. When unsure, break the expression into smaller named variables.", "key_points", ""),
            ("Common mistakes", "A frequent error is using / when you need an integer quotient; // performs floor division. Remember that % gives the remainder, not a percentage. Use parentheses when mixing multiple operator types.\n\nLogical operators work with truth values, but Python also treats some values as truthy or falsy. Learn explicit Boolean conditions first to keep programs clear.", "common_mistakes", ""),
        ],
        "cards": [
            ("Which operator calculates a power?", "**"),
            ("What is 17 // 5?", "3"),
            ("What is 17 % 5?", "2"),
            ("Which comparison operator means 'not equal to'?", "!="),
            ("When is A and B True?", "Only when both A and B are True."),
            ("What does not True produce?", "False."),
            ("What does 'py' in 'python' return?", "True."),
        ],
    },
    {
        "title": "Conditional statements",
        "description": "Make decisions with if, elif and else and combine conditions safely.",
        "learn": [
            ("The if statement", "A conditional statement lets a program choose which instructions to run. The if keyword is followed by a condition and a colon. The indented block runs only when the condition is True.\n\nConditions commonly use comparison operators such as >= or ==. The condition is evaluated when the program reaches the if statement.", "syntax", "temperature = 30\nif temperature > 25:\n    print(\"It is a warm day\")"),
            ("if and else", "Use else to provide an alternative block when the if condition is False. Only one of the two blocks runs. Both blocks must be indented consistently and aligned with each other.\n\nAn else statement does not have its own condition. It catches the remaining case when the if condition is not true.", "code_example", "number = 7\nif number % 2 == 0:\n    print(\"Even\")\nelse:\n    print(\"Odd\")"),
            ("Multiple choices with elif", "Use elif (short for else if) when there are several possible cases. Python checks conditions from top to bottom and runs the first matching block. If none match, the optional else block runs.\n\nPut more specific or restrictive conditions before broader ones. Once a branch runs, Python skips the remaining branches in that chain.", "code_example", "marks = 76\nif marks >= 90:\n    grade = \"A\"\nelif marks >= 75:\n    grade = \"B\"\nelif marks >= 50:\n    grade = \"C\"\nelse:\n    grade = \"Needs practice\"\nprint(grade)"),
            ("Nested conditions and common mistakes", "A nested if is an if statement inside another if block. Use nesting only when the second decision depends on the first. For complex decisions, logical operators can sometimes make the condition simpler.\n\nCommon mistakes include forgetting the colon, using = instead of ==, and incorrect indentation. Test boundary values such as exactly 50 when a condition says marks >= 50.", "common_mistakes", ""),
        ],
        "cards": [
            ("Which keyword starts a conditional block?", "if"),
            ("Which keyword checks another condition after an if?", "elif"),
            ("When does the else block run?", "When none of the preceding conditions in that if-chain is True."),
            ("What punctuation follows an if condition?", "A colon (:)."),
            ("Which operator checks equality in a condition?", "=="),
            ("In an if/elif/else chain, how many branches run?", "At most one branch runs."),
        ],
    },
    {
        "title": "Loops",
        "description": "Repeat instructions using for and while loops, range(), break and continue.",
        "learn": [
            ("Why use loops?", "A loop repeats a block of instructions. Instead of writing the same print statement many times, write it once inside a loop. Loops make programs shorter, easier to update and less repetitive.\n\nPython has for loops for iterating over items and while loops for repeating while a condition remains True.", "explanation", ""),
            ("for loops and range()", "A for loop takes each item from an iterable, one at a time, and runs the indented block. range(stop) generates numbers from 0 up to but not including stop. range(start, stop, step) lets you choose a starting value and step size.\n\nThe loop variable receives the next item on each iteration. It is commonly named i for a short numeric loop, but a descriptive name is often clearer.", "code_example", "for number in range(1, 6):\n    print(number)"),
            ("while loops", "A while loop repeats as long as its condition is True. Update the variable used by the condition inside the loop so that the loop can eventually stop.\n\nIf the condition never becomes False and there is no break, the program can run indefinitely. This is called an infinite loop. Make sure the loop has a clear stopping condition.", "code_example", "count = 1\nwhile count <= 3:\n    print(count)\n    count += 1"),
            ("break and continue", "break immediately exits the nearest loop. continue skips the remaining statements in the current iteration and moves to the next iteration. They are useful for early stopping or skipping selected items.\n\nIn nested loops, break affects only the nearest enclosing loop. Use these statements sparingly when a simple condition can express the same logic more clearly.", "syntax", "for number in range(1, 6):\n    if number == 3:\n        continue\n    if number == 5:\n        break\n    print(number)"),
            ("Common mistakes", "Check the start, stop and step values in range(); the stop value is excluded. Watch for off-by-one errors. In a while loop, ensure the condition variable changes when needed.\n\nIndentation determines which instructions repeat. A statement placed outside the loop runs only after the loop finishes.", "common_mistakes", ""),
        ],
        "cards": [
            ("Which loop is commonly used to visit each item in a list?", "for"),
            ("Does range(5) include the number 5?", "No. It generates 0, 1, 2, 3 and 4."),
            ("When does a while loop continue?", "While its condition evaluates to True."),
            ("What does break do?", "It exits the nearest enclosing loop."),
            ("What does continue do?", "It skips to the next iteration of the nearest loop."),
            ("What is an infinite loop?", "A loop that does not reach a stopping condition."),
        ],
    },
    {
        "title": "Lists",
        "description": "Store ordered collections and use indexing, slicing and list methods.",
        "learn": [
            ("Create and access lists", "A list stores an ordered collection of items inside square brackets. Lists can contain values of different types, although a list of similar values is often easier to work with. Lists are mutable, so you can change their contents after creation.\n\nIndexing starts at zero. Use a negative index to count from the end. An empty list is written as [].", "code_example", "fruits = [\"apple\", \"banana\", \"mango\"]\nprint(fruits[0])\nprint(fruits[-1])"),
            ("Slicing and updating", "A slice list[start:stop] creates a new list containing the selected range; the stop index is excluded. Assign to an index to replace one item. Use del or a method to remove items.\n\nLists can be nested, meaning a list can contain other lists. This can represent a simple table or grid.", "syntax", "numbers = [10, 20, 30, 40, 50]\nprint(numbers[1:4])\nnumbers[0] = 99\nprint(numbers)"),
            ("Useful list methods", "append(item) adds one item to the end. extend(iterable) adds several items. insert(index, item) inserts at a position. remove(value) removes the first matching value. pop() removes and returns an item. sort() sorts the list in place; reverse() reverses it in place.\n\nlen(list) gives the number of items. Use in to check membership. Some methods change the existing list and return None, so do not assign their return value back to the list unless the method documents a returned value.", "code_example", "scores = [70, 85]\nscores.append(90)\nscores.insert(0, 60)\nscores.remove(85)\nprint(scores)"),
            ("List comprehensions", "A list comprehension creates a new list from an iterable using a compact expression. It can include a condition to select which values are included. Start with a normal for loop first; use a comprehension when it makes the transformation easier to read.\n\nExample: squares = [n * n for n in range(1, 5)] creates [1, 4, 9, 16].", "code_example", "squares = [n * n for n in range(1, 5)]\nevens = [n for n in range(10) if n % 2 == 0]\nprint(squares)\nprint(evens)"),
            ("Common mistakes", "Remember that list indexes start at zero. Accessing a missing index raises IndexError. remove(value) searches for a value; pop(index) removes by position. append([1, 2]) adds one nested list, while extend([1, 2]) adds two separate items.\n\nWhen copying lists, assigning second = first does not create an independent copy; both names refer to the same list. Use first.copy() or first[:] for a shallow copy.", "common_mistakes", ""),
        ],
        "cards": [
            ("Which brackets create a list?", "Square brackets: []."),
            ("Are lists mutable?", "Yes. List items can be changed after creation."),
            ("What does append() do?", "Adds one item to the end of a list."),
            ("What is the difference between remove(x) and pop(i)?", "remove finds a value; pop removes and returns an item by index (or the last item by default)."),
            ("What does len(my_list) return?", "The number of items in the list."),
            ("What does [n*n for n in range(3)] produce?", "[0, 1, 4]."),
        ],
    },
    {
        "title": "Tuples",
        "description": "Use ordered, immutable collections and understand packing and unpacking.",
        "learn": [
            ("Create a tuple", "A tuple is an ordered collection, usually written with parentheses. Like lists, tuples support indexing, slicing and iteration. Unlike lists, tuples are immutable: you cannot replace, add or remove their elements after creation.\n\nA tuple with one item needs a trailing comma: single = (5,). Without the comma, (5) is just the integer 5 inside parentheses.", "syntax", "point = (4, 7)\ncolors = (\"red\", \"green\", \"blue\")\nsingle = (5,)\nprint(point[0])"),
            ("Packing and unpacking", "Packing means placing several values into a tuple. Unpacking assigns tuple items to separate variables. The number of target variables must match the number of values unless starred unpacking is used.\n\nTuple unpacking can make code readable when a function returns multiple values or when a pair of coordinates is handled together.", "code_example", "student = (\"Asha\", 12)\nname, age = student\nprint(name)\nprint(age)"),
            ("Tuple operations", "Use len() to count items, in to test membership and index() or count() to inspect values. You can concatenate tuples with + and repeat them with *. These operations create new tuples.\n\nA tuple can contain a mutable object such as a list. The tuple's reference cannot be replaced, but the contained list may still be changed. Immutability of a tuple does not automatically make every nested object immutable.", "key_points", ""),
            ("When to use tuples", "Tuples are useful for fixed groups of related values, such as a coordinate (x, y), a date (day, month, year) or a record that should not be structurally changed. Lists are usually more suitable when items need to be added, removed or updated.\n\nChoose the data structure based on how the data will be used, not just on the brackets you prefer.", "common_mistakes", ""),
        ],
        "cards": [
            ("Are tuples mutable or immutable?", "Immutable: their element references cannot be reassigned."),
            ("How do you create a one-item tuple containing 5?", "(5,) — the comma is essential."),
            ("What is tuple packing?", "Putting multiple values together into a tuple."),
            ("What is tuple unpacking?", "Assigning tuple elements to separate variables."),
            ("Can you use indexing with a tuple?", "Yes. Tuples are ordered and support indexing."),
            ("When might a tuple be preferable to a list?", "When the group of values is fixed and should not be structurally changed."),
        ],
    },
    {
        "title": "Dictionaries",
        "description": "Store key-value pairs and safely retrieve, add, update and remove values.",
        "learn": [
            ("Dictionary basics", "A dictionary stores data as key-value pairs. Create one with curly braces: person = {'name': 'Asha', 'age': 12}. A key is used to look up its associated value. Keys must be hashable; strings and numbers are common beginner-friendly keys.\n\nDictionaries are mutable. They preserve insertion order in modern Python, but you should use keys to access values rather than relying on numeric positions.", "explanation", ""),
            ("Access values safely", "Use person['name'] to access a value when the key is expected to exist. If the key is missing, this raises KeyError. Use person.get('city') to safely retrieve a value; get() returns None by default when the key is absent, or a default value you supply.\n\nThe in operator checks whether a key exists in a dictionary, not whether a value exists.", "code_example", "person = {\"name\": \"Asha\", \"age\": 12}\nprint(person[\"name\"])\nprint(person.get(\"city\", \"Not provided\"))"),
            ("Add, update and remove items", "Assign to a new key to add an item or to an existing key to update its value. update() can add or update several key-value pairs. pop(key) removes a key and returns its value. del removes a key-value pair. clear() removes all items.\n\nUse keys that clearly describe the values. A dictionary is a good fit for labelled information such as a student's name, grade and marks.", "syntax", "student = {\"name\": \"Asha\"}\nstudent[\"grade\"] = 6\nstudent[\"name\"] = \"Asha Verma\"\nstudent.update({\"active\": True})\nprint(student)"),
            ("Loop through dictionaries", "Use for key in data to iterate over keys. Use data.items() to get key-value pairs, data.keys() for keys and data.values() for values. These views reflect the dictionary's current contents.\n\nA dictionary can contain lists or other dictionaries, allowing structured data to be represented. Start with simple key-value pairs before nesting structures.", "code_example", "marks = {\"Math\": 90, \"Python\": 95}\nfor subject, score in marks.items():\n    print(subject, score)"),
            ("Common mistakes", "Remember that dictionary keys are used for lookup. The expression 'Asha' in student checks whether 'Asha' is a key. Use values() if you need to inspect values.\n\nUse square brackets for a required key and get() when absence is possible. Avoid changing a dictionary's size while directly iterating over it; build a separate result or iterate over a list of its keys.", "common_mistakes", ""),
        ],
        "cards": [
            ("What does a dictionary store?", "Key-value pairs."),
            ("Which brackets are commonly used to create a dictionary?", "Curly braces: {}."),
            ("What happens if you access a missing key with data['x']?", "Python raises KeyError."),
            ("What does data.get('x', 0) return if x is missing?", "The default value 0."),
            ("What does 'name' in person check?", "Whether 'name' is a key in the dictionary."),
            ("Which method provides key-value pairs for looping?", "items()."),
        ],
    },
    {
        "title": "Sets",
        "description": "Work with collections of unique values and perform basic set operations.",
        "learn": [
            ("What is a set?", "A set is an unordered collection of unique elements. Duplicate values are removed automatically. Sets are useful for removing duplicates and checking membership. Create a non-empty set with curly braces or set(iterable).\n\nThe empty set is set(), because {} creates an empty dictionary. Set elements must be hashable; lists cannot be individual set elements.", "explanation", ""),
            ("Add and remove elements", "add(value) inserts one element. update(iterable) inserts multiple elements. remove(value) deletes an element but raises KeyError if it is absent. discard(value) deletes it if present and does nothing if it is absent. pop() removes and returns an arbitrary element.\n\nSets do not support indexing because they are unordered. Convert to a list if you need an indexed sequence, but do not rely on set order.", "code_example", "subjects = {\"Math\", \"Science\"}\nsubjects.add(\"Python\")\nsubjects.discard(\"Art\")\nprint(subjects)"),
            ("Union, intersection and difference", "Union combines all unique elements from two sets using | or union(). Intersection finds elements common to both using & or intersection(). Difference finds elements in the first set but not the second using - or difference(). Symmetric difference finds elements that appear in either set but not both using ^.\n\nThese operations are useful for comparing groups, such as students enrolled in two activities.", "code_example", "a = {1, 2, 3}\nb = {3, 4, 5}\nprint(a | b)\nprint(a & b)\nprint(a - b)"),
            ("Membership and common mistakes", "Use in to test whether an element exists in a set. Sets can make repeated membership checks efficient for many tasks.\n\nDo not expect a fixed display order. Use set() for an empty set. A set removes duplicates, so it is not suitable when repeated values or their original positions matter.", "common_mistakes", ""),
        ],
        "cards": [
            ("What is the main property of a set?", "It stores unique elements; duplicates are removed."),
            ("How do you create an empty set?", "set()"),
            ("Which operator performs set union?", "|"),
            ("Which operator finds common elements?", "&"),
            ("What is the difference between remove() and discard()?", "remove() raises KeyError if absent; discard() does not."),
            ("Can you access set items by index?", "No. Sets are unordered and do not support indexing."),
        ],
    },
    {
        "title": "Functions",
        "description": "Create reusable blocks with def, parameters, return values and local scope.",
        "learn": [
            ("Why write functions?", "A function is a named, reusable block of code that performs a task. Functions help divide a large problem into smaller parts, avoid repetition and make programs easier to test. A function runs when it is called.\n\nUse a name that describes the action, such as calculate_total() or greet_user(). A function definition does not run its body immediately; the call does.", "syntax", "def greet():\n    print(\"Hello!\")\n\ngreet()"),
            ("Parameters and arguments", "A parameter is a name in the function definition. An argument is the actual value supplied when calling the function. A function can accept zero, one or many parameters.\n\nPositional arguments are matched by order. Keyword arguments are matched by parameter name, which can make calls easier to understand.", "code_example", "def greet(name):\n    print(\"Hello,\", name)\n\ngreet(\"Asha\")\ngreet(name=\"Ravi\")"),
            ("Default parameters and return", "A default parameter value is used when the caller does not provide that argument. Parameters with defaults should generally come after parameters without defaults.\n\nreturn sends a result back to the caller and ends the function. print() displays a value; return provides a value that other code can store, compare or calculate with. A function without an explicit return statement returns None.", "code_example", "def add(a, b=0):\n    return a + b\n\nresult = add(5, 3)\nprint(result)"),
            ("Variable scope", "A variable created inside a function is usually local to that function. A parameter is also local. A variable defined outside functions is global in that module. Prefer passing values as arguments and returning results instead of relying on global variables.\n\nThe local scope helps prevent one function from accidentally changing another function's data. The same variable name can be used in different functions without making them the same variable.", "key_points", ""),
            ("Common mistakes", "Remember the parentheses when calling a function. Check that the number of required arguments matches the call. Use return when a result must be used later; print alone does not return the displayed value.\n\nAvoid mutable default parameter values such as [] for beginners' functions; a default object can be shared across calls. Use None and create a new list inside the function when needed.", "common_mistakes", ""),
        ],
        "cards": [
            ("Which keyword defines a function?", "def"),
            ("What is a parameter?", "A variable named in a function definition that receives an argument."),
            ("What is an argument?", "The actual value passed to a function call."),
            ("What does return do?", "Sends a result back to the caller and ends the function."),
            ("What does a function return if there is no return statement?", "None."),
            ("What is a local variable?", "A variable created inside a function and normally available only within that function."),
            ("How is print() different from return?", "print() displays output; return provides a value to the calling code."),
        ],
    },
    {
        "title": "Error & exception handling",
        "description": "Understand common errors and handle runtime exceptions with try, except and finally.",
        "learn": [
            ("Three broad kinds of errors", "A syntax error means the code does not follow Python grammar, such as a missing colon. A runtime error happens while the program runs, such as dividing by zero. A logic error means the program runs but produces the wrong result.\n\nRead the traceback from the bottom for the exception type and message, then inspect the line numbers to locate where the problem occurred. Debugging is a normal part of programming.", "explanation", ""),
            ("try and except", "Place code that may raise an exception inside a try block. An except block handles a matching exception so the program can respond rather than stopping unexpectedly. Catch specific exceptions such as ValueError or ZeroDivisionError instead of catching every possible error without a reason.\n\nA useful handler explains what went wrong or asks the user to try again. Do not silently ignore errors that should be fixed.", "syntax", "try:\n    age = int(input(\"Enter age: \"))\nexcept ValueError:\n    print(\"Please enter a whole number.\")"),
            ("Multiple handlers and finally", "You can use more than one except block to handle different exception types. The first matching handler runs. An optional else block runs if no exception occurred in the try block.\n\nThe finally block runs whether an exception occurred or not. It is often used for cleanup. For files, the with statement is usually the preferred way to ensure the file is closed.", "code_example", "try:\n    number = int(input(\"Number: \"))\n    result = 10 / number\nexcept ValueError:\n    print(\"Enter digits for the number.\")\nexcept ZeroDivisionError:\n    print(\"Number must not be zero.\")\nelse:\n    print(result)\nfinally:\n    print(\"Finished.\")"),
            ("Raising exceptions and good practice", "Use raise when your function detects an invalid situation that the caller should handle. For example, a function may raise ValueError when a supplied age is negative.\n\nKeep the try block focused on the operation that may fail. Catch only exceptions you can handle meaningfully. Avoid using exceptions as a substitute for ordinary if/else logic when a simple condition is enough.", "key_points", ""),
            ("Common mistakes", "A bare except catches many errors and can hide programming bugs. Prefer specific exception classes. Do not put the entire program inside one huge try block.\n\nAn exception handler should not pretend an operation succeeded if it failed. Give the user a helpful message and preserve enough information to diagnose the issue.", "common_mistakes", ""),
        ],
        "cards": [
            ("What is a syntax error?", "An error caused by code that does not follow Python's grammar."),
            ("Which block contains code that may raise an exception?", "try"),
            ("Which exception commonly occurs when int('hello') is attempted?", "ValueError"),
            ("Which exception occurs when dividing a number by zero?", "ZeroDivisionError"),
            ("When does the finally block run?", "Whether an exception occurs or not."),
            ("Why should you catch specific exceptions?", "To handle expected problems without hiding unrelated programming errors."),
        ],
    },
    {
        "title": "File handling",
        "description": "Read and write text files safely using open(), file modes and with.",
        "learn": [
            ("Why use files?", "Variables are normally lost when a program ends. Files let a program store information so it can be used later. A text file stores readable characters. Python can open a file, read its contents, write new content and close it.\n\nA path identifies where a file is located. A relative path is interpreted from the program's current working directory; an absolute path starts from a known root location.", "explanation", ""),
            ("Open files and understand modes", "open(path, mode, encoding) returns a file object. Common modes are 'r' for reading, 'w' for writing (replaces existing content), 'a' for appending and 'x' for creating a new file without overwriting an existing one.\n\nUse encoding='utf-8' for ordinary text files. Reading a missing file in 'r' mode raises FileNotFoundError. Writing in 'w' mode can erase previous content, so use it carefully.", "syntax", "file = open(\"notes.txt\", \"r\", encoding=\"utf-8\")\ntext = file.read()\nfile.close()"),
            ("Use with to manage files", "The with statement creates a context in which a file is open. Python closes the file automatically when the indented block finishes, including when an exception occurs. This is safer and cleaner than remembering to call close() manually.\n\nread() reads all remaining content, readline() reads one line and readlines() returns a list of lines. You can also loop over a file object one line at a time.", "code_example", "with open(\"notes.txt\", \"r\", encoding=\"utf-8\") as file:\n    for line in file:\n        print(line.strip())"),
            ("Write and append text", "Use write() to write a string. It does not automatically add a newline, so include '\\n' when you want the next text on a new line. Mode 'w' replaces the file's previous contents; mode 'a' adds to the end.\n\nKeep file paths clear and test with a small sample file first. For structured data such as JSON or CSV, use the appropriate standard-library module rather than inventing a format.", "code_example", "with open(\"notes.txt\", \"w\", encoding=\"utf-8\") as file:\n    file.write(\"My first note\\n\")\n\nwith open(\"notes.txt\", \"a\", encoding=\"utf-8\") as file:\n    file.write(\"Another line\\n\")"),
            ("Common mistakes", "Do not forget that 'w' overwrites existing content. Use 'a' when you want to append. Make sure the file path is correct and that the program has permission to access it.\n\nUse with open(...) to avoid leaving files open. Use the right encoding for text and handle expected exceptions such as FileNotFoundError when appropriate.", "common_mistakes", ""),
        ],
        "cards": [
            ("Which function opens a file?", "open()"),
            ("Which file mode reads an existing file?", "'r'"),
            ("What does mode 'w' do to an existing file?", "It overwrites/replaces its contents."),
            ("Which mode adds new text to the end of a file?", "'a'"),
            ("Why is with open(...) recommended?", "It closes the file automatically when the block ends."),
            ("Which encoding is commonly recommended for text files?", "UTF-8 (encoding='utf-8')."),
        ],
    },
    {
        "title": "Modules & packages",
        "description": "Reuse code with import, explore standard-library modules and install packages with pip.",
        "learn": [
            ("Modules and imports", "A module is a Python file containing reusable code, such as functions, classes or variables. import makes a module's names available to your program. You can import the whole module or selected names with from ... import ....\n\nUsing the module name, such as math.sqrt(25), makes it clear where a function comes from and helps avoid name conflicts.", "syntax", "import math\nprint(math.sqrt(25))\n\nfrom math import pi\nprint(pi)"),
            ("Useful standard-library modules", "Python includes a standard library: modules that are available with a normal Python installation. math provides mathematical functions and constants. random provides tools for pseudo-random choices and numbers. datetime helps work with dates and times.\n\nUse the official module documentation when you need to know the exact function names, arguments and return values.", "code_example", "import random\nimport math\n\nprint(math.ceil(4.2))\nprint(random.randint(1, 6))"),
            ("Packages and pip", "A package groups related modules. pip is a tool commonly used to install packages from the Python Package Index or other configured sources. Run pip install package-name in the terminal associated with the Python environment you use.\n\nVirtual environments keep project dependencies separate. Activate the project's environment before installing packages so that they are installed in the correct place.", "explanation", ""),
            ("Import conventions and common mistakes", "Imports are usually placed near the top of a file. Avoid naming your own file math.py, random.py or json.py when you want to import the standard module with that name; your file may shadow the real module.\n\nIf an import fails, check the spelling, the active Python environment and whether the package is installed there. A package installed in one environment may not be available in another.", "common_mistakes", ""),
        ],
        "cards": [
            ("What is a Python module?", "A Python file containing reusable code such as functions, classes or variables."),
            ("Which keyword imports a module?", "import"),
            ("How do you call sqrt from the math module after import math?", "math.sqrt(value)"),
            ("Which standard-library module can generate random integers?", "random"),
            ("What is pip commonly used for?", "Installing and managing Python packages."),
            ("Why use a virtual environment?", "To isolate a project's Python packages and dependencies."),
        ],
    },
    {
        "title": "Basic Object-Oriented Programming",
        "description": "Model related data and behaviour using classes, objects, attributes and methods.",
        "learn": [
            ("Classes and objects", "A class is a blueprint that describes data and behaviour. An object is an individual instance created from that class. For example, a Student class can describe the information and actions shared by student objects.\n\nAttributes store information about an object. Methods are functions defined inside a class that describe behaviour. Object-oriented programming helps group related data and operations together.", "explanation", ""),
            ("Define a class and initialise objects", "Use the class keyword to define a class. The special method __init__ runs when a new object is created and is commonly used to set its initial attributes. The self parameter refers to the current object.\n\nWhen creating an object, pass the values needed by __init__. Python supplies the self argument automatically when an instance method is called through an object.", "code_example", "class Student:\n    def __init__(self, name, grade):\n        self.name = name\n        self.grade = grade\n\nstudent1 = Student(\"Asha\", 6)\nprint(student1.name)"),
            ("Methods and object state", "A method is a function defined inside a class. An instance method usually takes self as its first parameter and can read or update the object's attributes. Different objects created from the same class can hold different values.\n\nUse methods to express actions that belong naturally to an object, such as introduce() for a Student or deposit() for a BankAccount.", "syntax", "class Dog:\n    def __init__(self, name):\n        self.name = name\n\n    def bark(self):\n        print(self.name, \"says woof!\")\n\npet = Dog(\"Milo\")\npet.bark()"),
            ("Build a simple mental model", "Think of a class as a blueprint for making objects. The class defines which attributes and methods an object will have; each object stores its own instance data. The dot operator accesses an attribute or calls a method, for example student.name or student.introduce().\n\nStart with one class and a few objects. Learn inheritance and more advanced object-oriented ideas only after classes, objects, self and __init__ are comfortable.", "key_points", ""),
            ("Common mistakes", "The method name is __init__ with two underscores on each side. Inside an instance method, use self.attribute to store data on the object. When calling a method through an object, do not manually pass self; Python supplies it.\n\nClass names conventionally use CapWords, such as BankAccount. Method and attribute names usually use snake_case.", "common_mistakes", ""),
        ],
        "cards": [
            ("What is a class?", "A blueprint that defines the data and behaviour of objects."),
            ("What is an object?", "An instance created from a class."),
            ("Which method commonly initialises a new object?", "__init__()"),
            ("What does self refer to in an instance method?", "The current object instance."),
            ("What is an attribute?", "Data associated with an object or class."),
            ("What is a method?", "A function defined inside a class."),
            ("How do you access an object's name attribute?", "Use dot notation, for example student.name."),
        ],
    },
]


class Command(BaseCommand):
    help = "Create or update the published 17-chapter Python Basics learning content and flashcards."

    @transaction.atomic
    def handle(self, *args, **options):
        area, _ = LearningArea.objects.update_or_create(
            name="Python Programming",
            defaults={"icon": "🐍", "description": "Learn Python programming step by step.", "order": 1, "published": True, "archived": False},
        )
        course, _ = Course.objects.update_or_create(
            learning_area=area,
            title="Python Basics",
            defaults={"description": "A beginner-friendly, chapter-wise introduction to Python programming.", "target_grade": "6-10", "difficulty": Course.Difficulty.BEGINNER, "order": 1, "published": True, "archived": False},
        )

        for number, chapter_data in enumerate(CURRICULUM, start=1):
            chapter, _ = Chapter.objects.update_or_create(
                course=course,
                chapter_number=number,
                defaults={"title": chapter_data["title"], "description": chapter_data["description"], "order": number, "published": True, "archived": False},
            )
            topic, _ = Topic.objects.update_or_create(
                chapter=chapter,
                title="Core concepts and guided examples",
                defaults={"description": chapter_data["description"], "order": 1, "published": True, "archived": False},
            )

            for order, (title, body, kind, code) in enumerate(chapter_data["learn"], start=1):
                LearningMaterial.objects.update_or_create(
                    topic=topic,
                    title=title,
                    defaults={
                        "material_type": kind,
                        "content": body,
                        "code": code,
                        "difficulty": LearningMaterial.Difficulty.BEGINNER,
                        "order": order,
                        "published": True,
                        "archived": False,
                    },
                )

            for order, exercise in enumerate(chapter_data.get("practice", []), start=1):
                PracticeExercise.objects.update_or_create(
                    topic=topic,
                    title=exercise["title"],
                    defaults={
                        "instructions": exercise["instructions"],
                        "starter_code": exercise["starter_code"],
                        "expected_output": exercise["expected_output"],
                        "test_cases": exercise["test_cases"],
                        "difficulty": exercise["difficulty"],
                        "order": order,
                        "published": True,
                        "archived": False,
                    },
                )

            for order, (question, answer) in enumerate(chapter_data["cards"], start=1):
                Flashcard.objects.update_or_create(
                    topic=topic,
                    question=question,
                    defaults={"answer": answer, "hint": "", "order": order, "published": True, "archived": False},
                )

        self.stdout.write(self.style.SUCCESS(
            f"Python Basics curriculum ready: {len(CURRICULUM)} chapters, "
            f"{sum(len(c['learn']) for c in CURRICULUM)} lesson materials, "
            f"{sum(len(c['cards']) for c in CURRICULUM)} flashcards, "
            f"{sum(len(c.get('practice', [])) for c in CURRICULUM)} practice exercises."
        ))
