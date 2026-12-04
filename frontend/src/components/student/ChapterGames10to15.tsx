"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Gamepad2, Lightbulb, RotateCcw, Trophy } from "lucide-react";

type Question = { prompt: string; options: string[]; answer: number; explanation: string; hint: string };
type Game = { id: string; title: string; subtitle: string; skill: string; questions: Question[] };
type Pack = { title: string; intro: string; games: Game[] };
const q = (prompt: string, options: string[], answer: number, explanation: string, hint: string): Question =>
  ({ prompt, options, answer, explanation, hint });

const packs: Record<10 | 11 | 12 | 13 | 14 | 15, Pack> = {
  10: {
    title: "File Handling in Python",
    intro: "Become the class data manager: save, read, update and organise information in files.",
    games: [
      { id:"file-detective", title:"File Detective", subtitle:"Choose the right file operation for a real task.", skill:"Persistent storage", questions:[
        q("A school must keep attendance after the program closes. What should it use?",["A variable only","A file","A print statement","A comment"],1,"A file stores information persistently so it remains available after the program ends.","Think beyond the current program run."),
        q("Which built-in function opens a file?",["open()","file()","read()","save()"],0,"open() creates a file object for reading or writing.","It is a common built-in function."),
        q("What does close() do?",["Deletes the file","Closes the file and releases its resource","Prints file contents","Renames the file"],1,"Closing a file releases the associated resource and completes file handling.","It finishes your work with the file.")
      ]},
      { id:"mode-match", title:"File Mode Match", subtitle:"Select read, write and append modes.", skill:"File modes", questions:[
        q("Which mode opens an existing file for reading?",["w","a","r","x"],2,"r is the read mode.","Read begins with the letter r."),
        q("Which mode replaces existing content when writing?",["r","w","a","x"],1,"w creates or truncates a file before writing.","Be careful: this mode can overwrite."),
        q("You want to add a new attendance line without erasing old lines. Which mode?",["a","w","r","x"],0,"Append mode a writes at the end of the file.","Add at the end.")
      ]},
      { id:"read-race", title:"Read Race", subtitle:"Pick the method that retrieves the required text.", skill:"read(), readline(), readlines()", questions:[
        q("Which method reads all remaining content as one string?",["read()","readline()","write()","close()"],0,"read() returns the remaining content as a string.","One complete string."),
        q("Which method reads one line at a time?",["read()","readline()","readlines()","append()"],1,"readline() returns the next line.","Singular line."),
        q("Which method returns file lines as a list?",["write()","close()","readlines()","seek()"],2,"readlines() collects lines into a list of strings.","Look for the plural method.")
      ]},
      { id:"write-workshop", title:"Write Workshop", subtitle:"Build a small school record safely.", skill:"Writing and context managers", questions:[
        q("Which file method writes text to an open file?",["send()","write()","put()","store()"],1,"write() writes a string to the file.","The method name describes the action."),
        q("What is the main benefit of using with open(...) as f?",["It automatically closes the file","It encrypts the file","It sorts the file","It makes every file read-only"],0,"The context manager closes the file automatically when the block exits.","It manages the resource for you."),
        q("What does f.write('Hello') return in text mode?",["The string 'Hello'","The number of characters written","Always True","The file size"],1,"write() returns the number of characters written.","Count the characters.")
      ]},
      { id:"file-path-puzzle", title:"File Path Puzzle", subtitle:"Understand paths, extensions and safe file use.", skill:"Paths and file organisation", questions:[
        q("Which is a common text-file extension?",[".py"," .txt",".jpg",".mp3"],1,".txt is commonly used for plain text files.","Think plain text."),
        q("A relative path is interpreted from which location?",["The current working directory","The computer's BIOS","The internet","The file extension"],0,"A relative path is resolved from the current working directory.","It depends on where the program runs."),
        q("Why should a program handle a missing-file error?",["Files can be moved or absent","Python always creates every file","It makes code run faster","It changes file permissions"],0,"A requested file may not exist, so robust programs handle that case.","Imagine the file was deleted.")
      ]}
    ]
  },
  11: {
    title: "Algebra Using Python",
    intro: "Use Python as a maths assistant for powers, logarithms, expressions and everyday calculations.",
    games: [
      { id:"power-tower", title:"Power Tower", subtitle:"Calculate powers and identify the correct operator.", skill:"Exponentiation", questions:[
        q("Which Python operator calculates a power?",["^","**","//","%%"],1,"Python uses ** for exponentiation.","Two stars."),
        q("What is 2**5?",["10","16","32","64"],2,"2 × 2 × 2 × 2 × 2 = 32.","Double the value five times from 1."),
        q("What is 3**2 + 4?",["13","14","18","49"],0,"3**2 is 9, and 9 + 4 = 13.","Follow operator precedence.")
      ]},
      { id:"logarithm-lab", title:"Logarithm Lab", subtitle:"Connect powers with logarithms.", skill:"log(), log2(), log10()", questions:[
        q("Which NumPy function calculates base-10 logarithm?",["log2()","log10()","sqrt()","exp()"],1,"log10(y) returns the power of 10 that gives y.","The function name includes its base."),
        q("If 10**3 = 1000, what is log10(1000)?",["2","3","10","100"],1,"10 raised to 3 equals 1000, so log10(1000) = 3.","Reverse the power."),
        q("Which function is the inverse of the natural logarithm?",["sqrt()","exp()","abs()","floor()"],1,"exp(log(x)) returns x for positive x, subject to floating-point precision.","It reverses the natural log.")
      ]},
      { id:"expression-builder", title:"Expression Builder", subtitle:"Translate algebra into Python expressions.", skill:"Algebraic expressions", questions:[
        q("How should x squared be written in Python?",["x^2","x**2","x*2","2x"],1,"Use x**2; ^ is not the exponentiation operator.","Use the power operator."),
        q("If x=4, what is 3*x + 2?",["10","12","14","18"],2,"3 × 4 + 2 = 14.","Multiply before adding."),
        q("Which expression represents (a+b) divided by 2?",["a+b/2","a+b//2","(a+b)/2","a/(b+2)"],2,"Parentheses ensure the sum is calculated before division.","Group the numerator.")
      ]},
      { id:"math-function-market", title:"Math Function Market", subtitle:"Choose useful mathematical functions.", skill:"Python math functions", questions:[
        q("Which function gives the square root of 81?",["math.sqrt(81)","math.log(81)","math.exp(81)","math.ceil(81)"],0,"math.sqrt(81) returns 9.0.","Square root reverses squaring."),
        q("What does abs(-12) return?",["-12","0","12","144"],2,"abs() returns the non-negative magnitude.","Absolute value is distance from zero."),
        q("What does round(3.76, 1) return?",["3","3.7","3.8","4"],2,"Rounding to one decimal place gives 3.8.","Look at the second decimal digit.")
      ]},
      { id:"budget-algebra", title:"Budget Algebra Challenge", subtitle:"Solve shopping and savings problems with expressions.", skill:"Modelling with variables", questions:[
        q("A notebook costs p rupees. What is the cost of 6 notebooks?",["p+6","p**6","6*p","p/6"],2,"Repeated equal cost is multiplication: 6 × p.","Six groups of p."),
        q("You have ₹500 and spend x rupees. Which expression is the balance?",["500+x","x-500","500-x","500*x"],2,"Subtract spending from the starting amount.","Money left = start − spend."),
        q("If x=25, what is 4*x - 30?",["40","70","100","130"],0,"4 × 25 − 30 = 100 − 30 = 70.","Check arithmetic carefully.")
      ]}
    ]
  },
  12: {
    title: "Geometry Using Python",
    intro: "Use Turtle-style commands and coordinate thinking to create shapes and solve geometry puzzles.",
    games: [
      { id:"turtle-driver", title:"Turtle Driver", subtitle:"Control a drawing turtle with movement commands.", skill:"Turtle movement", questions:[
        q("What does turtle.forward(100) do?",["Turns 100 degrees","Moves forward 100 units","Moves to (100,100)","Lifts the pen"],1,"forward(distance) moves in the current heading.","It moves, it does not turn."),
        q("What does turtle.left(90) do?",["Moves left 90 units","Turns left by 90 degrees","Draws a circle","Changes x to 90"],1,"left(90) changes the heading counter-clockwise by 90 degrees.","This is an angle."),
        q("Which command moves the turtle to coordinate (50, 20)?",["turtle.goto(50,20)","turtle.forward(50,20)","turtle.xy(50,20)","turtle.move(50,20)"],0,"goto(x, y) moves to a specified coordinate.","Use the coordinate command.")
      ]},
      { id:"polygon-builder", title:"Polygon Builder", subtitle:"Calculate turns and sides to draw regular polygons.", skill:"Polygon angles", questions:[
        q("How many sides does a hexagon have?",["5","6","7","8"],1,"A hexagon has six sides.","Hex means six."),
        q("What turning angle makes a square with repeated turtle.forward() and turtle.right()?",["45°","60°","90°","120°"],2,"A square turns 90 degrees at each corner.","360 degrees divided by four."),
        q("What is the exterior turn angle for a regular pentagon?",["36°","60°","72°","108°"],2,"360° ÷ 5 = 72°.","A full turn is 360 degrees.")
      ]},
      { id:"coordinate-quest", title:"Coordinate Quest", subtitle:"Navigate points on the x-y plane.", skill:"Cartesian coordinates", questions:[
        q("In the point (3, -2), what is the x-coordinate?",["-2","2","3","-3"],2,"The first value is x and the second is y.","Read the pair in order."),
        q("Which direction does a positive y movement go on the usual screen-independent Cartesian plane?",["Down","Up","Left","Right"],1,"Positive y points upward in the standard Cartesian plane.","Think of the vertical axis."),
        q("What is the distance from (0,0) to (3,4)?",["4","5","6","7"],1,"Using the Pythagorean theorem, √(3²+4²) = 5.","This is a 3-4-5 triangle.")
      ]},
      { id:"area-perimeter", title:"Area & Perimeter Arena", subtitle:"Solve practical measurement challenges.", skill:"Area and perimeter", questions:[
        q("What is the area of a rectangle 8 cm by 5 cm?",["13 cm²","26 cm²","40 cm²","80 cm²"],2,"Area = length × breadth = 8 × 5 = 40 cm².","Multiply the sides."),
        q("What is the perimeter of a square with side 7 cm?",["14 cm","21 cm","28 cm","49 cm"],2,"Perimeter = 4 × side = 28 cm.","Add all four equal sides."),
        q("Which formula gives the area of a triangle?",["base × height","½ × base × height","2 × (base + height)","base + height"],1,"Triangle area is half the area of a rectangle with the same base and height.","Remember the one-half.")
      ]},
      { id:"pattern-studio", title:"Geometry Pattern Studio", subtitle:"Choose commands to create repeating visual patterns.", skill:"Loops and geometric drawing", questions:[
        q("Why use a loop to draw a regular octagon?",["It repeats the same side-and-turn instructions","It changes the turtle into a circle","It stores the picture in a database","It removes coordinates"],0,"A loop repeats the drawing instructions eight times.","Same action, repeated."),
        q("How many times should the side-and-turn sequence repeat for a hexagon?",["4","5","6","8"],2,"A hexagon has six sides, so repeat six times.","One repetition per side."),
        q("Which command is commonly used to stop drawing while moving?",["penup()","pendown()","forward()","left()"],0,"penup() lifts the pen so movement does not draw a line.","Lift the pen.")
      ]}
    ]
  },
  13: {
    title: "Functions in Python",
    intro: "Build reusable code blocks, pass information through parameters and return useful results.",
    games: [
      { id:"function-blueprint", title:"Function Blueprint", subtitle:"Construct and call reusable functions.", skill:"def and function calls", questions:[
        q("Which keyword starts a function definition?",["func","def","function","make"],1,"Python function definitions begin with def.","It is a short keyword."),
        q("Which statement calls a function named greet?",["def greet()","greet()","call greet","run(greet)"],1,"The function name followed by parentheses calls it.","Definition and call are different."),
        q("Why are functions useful?",["They organise and reuse code","They automatically fix every bug","They remove all variables","They stop loops"],0,"Functions package reusable instructions under a meaningful name.","Think of a reusable recipe.")
      ]},
      { id:"parameter-passport", title:"Parameter Passport", subtitle:"Match arguments to function parameters.", skill:"Parameters and arguments", questions:[
        q("In def square(n):, what is n?",["An argument","A parameter","A return value","A module"],1,"n is a parameter listed in the function definition.","It is in the definition."),
        q("What value is passed to n by square(5)?",["square","5","n","None"],1,"The argument 5 is assigned to parameter n for that call.","Look inside the parentheses."),
        q("In add(2, 7), how many positional arguments are supplied?",["1","2","7","9"],1,"Two values, 2 and 7, are passed.","Count the values.")
      ]},
      { id:"return-race", title:"Return Value Race", subtitle:"Distinguish returning a value from printing it.", skill:"return statement", questions:[
        q("Which keyword sends a result back to the caller?",["print","return","input","yield"],1,"return sends a value back and ends that function call.","It sends something back."),
        q("A function only runs print(8) and has no return statement. What does it return?",["8","0","None","True"],2,"A function without an explicit return value returns None.","Printing is not returning."),
        q("Which line stores a function's returned result?",["result = add(2,3)","print = add","def = add(2,3)","return = result"],0,"Assignment captures the returned value in result.","Put the variable on the left.")
      ]},
      { id:"scope-detective", title:"Scope Detective", subtitle:"Find where a variable can be accessed.", skill:"Local and global scope", questions:[
        q("A variable created inside a function is usually called what?",["Global","Local","Built-in","Imported"],1,"A variable assigned inside a function is local by default.","It belongs to the function."),
        q("Can a function normally read a global variable if no local variable shadows it?",["Yes","No","Only in a loop","Only after print"],0,"Functions can read names from the global scope when not shadowed.","Reading and changing are different."),
        q("Which keyword allows assignment to a global name inside a function?",["outer","global","public","static"],1,"The global statement declares that assignment refers to the module-level name.","It explicitly names the scope.")
      ]},
      { id:"function-toolbox", title:"Function Toolbox", subtitle:"Choose the right function design for daily-life tasks.", skill:"Reusable problem solving", questions:[
        q("A function calculates total price from quantity and unit price. What should it receive?",["No information","Quantity and unit price","Only a print command","A file name"],1,"Those inputs are needed to calculate the total.","Identify the data required."),
        q("Which function name is most descriptive for calculating an average?",["f1","doit","calculate_average","x"],2,"A descriptive name communicates the function's purpose.","Prefer meaningful names."),
        q("What is a good reason to split a long program into functions?",["Each function can handle one clear task","It makes every program slower","It prevents using parameters","It removes the need to test"],0,"Small functions improve organisation, reuse and testing.","One function, one responsibility.")
      ]}
    ]
  },
  14: {
    title: "Error and Exception Handling",
    intro: "Become a debugging detective: recognise errors, handle exceptions and keep programs safe.",
    games: [
      { id:"error-classifier", title:"Error Classifier", subtitle:"Identify syntax, runtime and logical errors.", skill:"Types of errors", questions:[
        q("Code that breaks Python grammar causes which error?",["Runtime error","Syntax error","Logical error","Network error"],1,"A syntax error means the code does not follow Python grammar.","The code cannot be parsed correctly."),
        q("What error is raised by 10 / 0?",["ValueError","NameError","ZeroDivisionError","TypeError"],2,"Division by zero raises ZeroDivisionError.","The divisor is zero."),
        q("A program runs but calculates the wrong total. What kind of error is this?",["Syntax","Logical","Import","Indentation only"],1,"A logical error produces an incorrect result despite running.","The program runs, but the answer is wrong.")
      ]},
      { id:"try-except-rescue", title:"Try-Except Rescue", subtitle:"Choose the correct exception-handling structure.", skill:"try and except", questions:[
        q("Which keyword begins a block that may raise an exception?",["catch","try","error","check"],1,"The try block contains statements that may raise exceptions.","It is the first block."),
        q("Which keyword handles a matching exception?",["except","finally","raise","assert"],0,"An except block handles the exception from its associated try block.","It handles the exception."),
        q("What happens if a matching exception is raised inside try?",["The matching except block can run","The program always restarts","Python deletes the file","The except block is skipped"],0,"Control transfers to the matching except handler.","The handler is there for this case.")
      ]},
      { id:"exception-match", title:"Exception Match-Up", subtitle:"Match common problems to exception types.", skill:"Common built-in exceptions", questions:[
        q("Using an undefined variable name commonly raises which exception?",["NameError","IndexError","KeyError","OSError"],0,"NameError occurs when a name cannot be found.","The name is not defined."),
        q("Accessing list index 10 when the list has only 3 items raises what?",["TypeError","IndexError","ValueError","NameError"],1,"IndexError is raised when a sequence index is out of range.","The index is outside the list."),
        q("Converting the text 'hello' with int('hello') raises what?",["ValueError","ZeroDivisionError","KeyError","SyntaxError"],0,"The type is acceptable, but the string's value is not a valid integer.","The conversion value is invalid.")
      ]},
      { id:"finally-station", title:"Finally Station", subtitle:"Understand cleanup and deliberate exception raising.", skill:"finally and raise", questions:[
        q("When does a finally block normally execute?",["Only when no error occurs","Whether or not an exception occurs","Only when except is missing","Only at program start"],1,"finally is used for cleanup and normally runs as control leaves the try statement.","It runs at the end either way."),
        q("Which keyword deliberately raises an exception?",["throw","raise","except","error"],1,"raise triggers an exception.","The keyword is literal."),
        q("Why might a program use finally when working with a resource?",["To perform cleanup","To hide every error","To repeat a loop","To convert strings"],0,"finally can ensure cleanup actions are attempted even when an error occurs.","Think closing or releasing.")
      ]},
      { id:"debugging-clinic", title:"Debugging Clinic", subtitle:"Choose safe fixes instead of hiding problems.", skill:"Debugging strategy", questions:[
        q("What is a useful first step when a traceback appears?",["Read the final error type and traceback location","Delete random lines","Ignore the message","Reinstall the computer"],0,"The traceback points to where the exception occurred and identifies its type.","Start with the evidence."),
        q("Why should you avoid a bare except for every error?",["It can hide unexpected problems","It makes code easier to understand","It catches only one error","It improves type checking"],0,"A broad handler may conceal bugs that should be investigated.","Do not hide unknown failures."),
        q("What should you do after fixing a bug?",["Test the affected case again","Assume it is fixed","Delete all tests","Remove error messages"],0,"Retesting verifies the correction and helps prevent regressions.","Check the fix.")
      ]}
    ]
  },
  15: {
    title: "File Handling in Python",
    intro: "Apply file skills to structured records, safe updates, line-by-line processing and data reports.",
    games: [
      { id:"record-keeper", title:"Record Keeper", subtitle:"Manage a simple student record file.", skill:"open(), read() and write()", questions:[
        q("Which function opens a file and returns a file object?",["open()","read()","file()","write()"],0,"open() creates a file object using the supplied path and mode.","It starts file access."),
        q("Which method reads the remaining file content as one string?",["read()","readline()","write()","close()"],0,"read() returns the remaining content as a string.","Read all remaining text."),
        q("Which mode is used to add new records at the end?",["r","w","a","x"],2,"Append mode preserves existing content and adds new data at the end.","Add, don't overwrite.")
      ]},
      { id:"line-by-line", title:"Line-by-Line Challenge", subtitle:"Process a large file without loading it all at once.", skill:"Iterating over files", questions:[
        q("What does readline() return?",["One line","The whole file as a list","The file size","A file object"],0,"readline() returns the next line from the current file position.","One line per call."),
        q("How can you process each line in a text file efficiently?",["for line in file:","for file in line:","if file == line:","print(file, line)"],0,"File objects are iterable, so a for loop can process lines one by one.","A file can be iterated."),
        q("Why is line-by-line reading useful for very large files?",["It avoids loading all contents into memory at once","It encrypts each line","It sorts the file automatically","It removes blank lines"],0,"Streaming lines can reduce memory use for large files.","Think about memory.")
      ]},
      { id:"safe-file-manager", title:"Safe File Manager", subtitle:"Prevent accidental overwrites and resource leaks.", skill:"File modes and context managers", questions:[
        q("Which mode can erase existing content when opening for writing?",["r","w","a","rb"],1,"w mode truncates an existing file before writing.","Watch out for overwrite."),
        q("What is the benefit of with open(path) as f?",["The file is automatically closed after the block","The file is copied to cloud","The file becomes read-only forever","The file is sorted"],0,"The context manager reliably closes the file when leaving the block.","Automatic cleanup."),
        q("Which mode is commonly used to create a new file but fail if it already exists?",["x","r","a","w"],0,"Exclusive creation mode x raises an error if the target already exists.","X for exclusive creation.")
      ]},
      { id:"data-report", title:"Data Report Builder", subtitle:"Count lines and characters to make a mini report.", skill:"File processing and aggregation", questions:[
        q("If a file contains three lines, how many times does a for-line loop run?",["Once","Twice","Three times","It never runs"],2,"The loop processes each line, so it runs three times.","One iteration per line."),
        q("What does len(line) return for a string line?",["Number of characters","Number of files","The line's first word","The file mode"],0,"len() returns the number of characters in the string, including a newline if present.","Count characters."),
        q("To count the number of lines, what should you do inside the loop?",["Increase a counter by 1","Multiply the counter by 0","Close the file each time","Change the file mode"],0,"Increment a line counter once for each line processed.","One line means plus one.")
      ]},
      { id:"file-troubleshooter", title:"File Troubleshooter", subtitle:"Solve common file path and input/output problems.", skill:"File errors and robust I/O", questions:[
        q("Which exception commonly occurs when opening a path that does not exist?",["FileNotFoundError","NameError","ZeroDivisionError","IndexError"],0,"FileNotFoundError indicates the requested file or path could not be found.","The file is missing."),
        q("What should a program do if a file may be missing?",["Handle FileNotFoundError appropriately","Assume the file exists","Use an infinite loop","Rename every file"],0,"A robust program handles the missing-file case and gives a useful response.","Plan for missing data."),
        q("After writing important data, why should you close the file or exit a with block?",["To finish file handling and release resources","To delete the data","To change text into numbers","To make the file invisible"],0,"Closing the file completes the operation and releases the resource.","Finish cleanly.")
      ]}
    ]
  }
};

export default function ChapterGames10to15({ chapterNumber }: { chapterNumber: 10 | 11 | 12 | 13 | 14 | 15 }) {
  const pack = packs[chapterNumber];
  const [activeId, setActiveId] = useState<string | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [completed, setCompleted] = useState<string[]>([]);
  const activeGame = pack.games.find((game) => game.id === activeId) ?? null;
  const question = activeGame?.questions[questionIndex] ?? null;
  const totalPoints = useMemo(() => Object.values(scores).reduce((sum, score) => sum + score, 0), [scores]);

  function openGame(id: string) {
    setActiveId(id); setQuestionIndex(0); setSelected(null); setChecked(false); setShowHint(false); setCorrectCount(0);
  }
  function resetGame() {
    setQuestionIndex(0); setSelected(null); setChecked(false); setShowHint(false); setCorrectCount(0);
  }
  function nextQuestion() {
    if (!activeGame || !question || selected === null) return;
    const nextCorrect = correctCount + (selected === question.answer ? 1 : 0);
    if (questionIndex + 1 < activeGame.questions.length) {
      setCorrectCount(nextCorrect); setQuestionIndex((index) => index + 1);
      setSelected(null); setChecked(false); setShowHint(false);
    } else {
      setScores((old) => ({ ...old, [activeGame.id]: nextCorrect * 10 }));
      setCompleted((old) => old.includes(activeGame.id) ? old : [...old, activeGame.id]);
      setActiveId(null); setSelected(null); setChecked(false);
    }
  }
  if (!activeGame || !question) return <section className="space-y-5">
    <div className="rounded-2xl bg-gradient-to-r from-indigo-950 via-blue-900 to-cyan-800 p-6 text-white sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[.18em] text-cyan-200">Chapter {chapterNumber} · Game zone</p>
      <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{pack.title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">{pack.intro}</p>
      <div className="mt-5 flex flex-wrap gap-4 text-sm"><span className="inline-flex items-center gap-2"><Trophy size={16}/>{completed.length}/5 games completed</span><span>{totalPoints} points earned</span></div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-cyan-300" style={{ width: (completed.length / 5 * 100) + "%" }}/></div>
    </div>
    <div className="grid gap-4 md:grid-cols-2">{pack.games.map((game, index) => <button key={game.id} type="button" onClick={() => openGame(game.id)} className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
      <div className="flex items-center justify-between gap-3"><span className="rounded-xl bg-blue-50 p-3 text-blue-800"><Gamepad2 size={22}/></span>{completed.includes(game.id) ? <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700"><CheckCircle2 size={13}/>Completed · {scores[game.id] ?? 0}/30</span> : <span className="text-xs font-semibold text-slate-400">GAME {index + 1}</span>}</div>
      <h3 className="mt-4 text-lg font-bold text-slate-900">{game.title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{game.subtitle}</p><p className="mt-3 text-xs font-semibold text-blue-700">{game.skill}</p><p className="mt-4 text-sm font-semibold text-slate-800 group-hover:text-blue-700">{completed.includes(game.id) ? "Play again" : "Start game"} →</p>
    </button>)}</div>
  </section>;

  const isCorrect = selected === question.answer;
  return <section className="space-y-4">
    <button type="button" onClick={() => setActiveId(null)} className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"><ArrowLeft size={16}/>All Chapter {chapterNumber} games</button>
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-blue-700">Chapter {chapterNumber} · Game mission</p><h2 className="mt-1 text-2xl font-bold text-slate-900">{activeGame.title}</h2><p className="mt-2 text-sm text-slate-600">{activeGame.subtitle}</p></div><button type="button" onClick={resetGame} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600"><RotateCcw size={14}/>Restart</button></div>
      <div className="mt-6 flex items-center justify-between text-xs font-semibold text-slate-500"><span>Question {questionIndex + 1} of {activeGame.questions.length}</span><span>{correctCount * 10} points so far</span></div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{ width: ((questionIndex + 1) / activeGame.questions.length * 100) + "%" }}/></div>
      <div className="mt-6 rounded-xl bg-slate-50 p-4 sm:p-5"><h3 className="text-lg font-semibold leading-7 text-slate-900">{question.prompt}</h3></div>
      <div className="mt-4 grid gap-3">{question.options.map((option, index) => <button key={option} type="button" disabled={checked} onClick={() => setSelected(index)} className={"rounded-xl border p-4 text-left text-sm font-medium transition " + (selected === index ? "border-blue-500 bg-blue-50 text-blue-950" : "border-slate-200 text-slate-700 hover:border-blue-300") + (checked && index === question.answer ? " border-green-500 bg-green-50 text-green-950" : "") + (checked && selected === index && !isCorrect ? " border-amber-400 bg-amber-50 text-amber-950" : "")}><span className="mr-3 inline-grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-xs font-bold">{String.fromCharCode(65 + index)}</span>{option}</button>)}</div>
      <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => setShowHint((value) => !value)} disabled={checked} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-40"><Lightbulb size={15}/>{showHint ? "Hide hint" : "Show hint"}</button><button type="button" onClick={() => setChecked(true)} disabled={selected === null || checked} className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40">Check answer</button></div>
      {showHint && !checked && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Hint: {question.hint}</p>}
      {checked && <div role="status" className={"mt-4 rounded-xl border p-4 text-sm " + (isCorrect ? "border-green-200 bg-green-50 text-green-900" : "border-amber-200 bg-amber-50 text-amber-950")}><p className="font-bold">{isCorrect ? "Correct! +10 points" : "Not quite — review the explanation."}</p>{!isCorrect && <p className="mt-1"><strong>Correct answer:</strong> {question.options[question.answer]}</p>}<p className="mt-1 leading-6">{question.explanation}</p><button type="button" onClick={nextQuestion} className="mt-3 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white">{questionIndex + 1 < activeGame.questions.length ? "Next question" : "Finish game"}</button></div>}
    </div>
  </section>;
}
