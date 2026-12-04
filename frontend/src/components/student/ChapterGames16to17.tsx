"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Gamepad2, Lightbulb, RotateCcw, Trophy } from "lucide-react";

type Question = { prompt: string; options: string[]; answer: number; explanation: string; hint: string };
type Game = { id: string; title: string; subtitle: string; skill: string; questions: Question[] };
type Pack = { title: string; intro: string; games: Game[] };
const q = (prompt: string, options: string[], answer: number, explanation: string, hint: string): Question => ({ prompt, options, answer, explanation, hint });

const packs: Record<16 | 17, Pack> = {
  16: {
    title: "Modules and Packages",
    intro: "Become a Python project organiser: import useful tools, reuse modules and arrange code into packages.",
    games: [
      { id:"module-detective", title:"Module Detective", subtitle:"Identify modules and their purpose.", skill:"Modules and code reuse", questions:[
        q("What is a Python module commonly?",["A single Python file containing code","A computer processor","A loop","A database table"],0,"A module is commonly a .py file containing reusable Python definitions and statements.","Think of a .py file."),
        q("Why are modules useful?",["They prevent all errors","They organise and reuse code","They replace variables","They make programs harder to read"],1,"Modules separate related code and make it reusable across programs.","Think reuse."),
        q("Which file could be imported as a module named calculator?",["calculator.py","calculator.txt","calculator.jpg","calculator.exe"],0,"A Python file named calculator.py can be imported as calculator when it is on the import path.","Look for the Python extension.")
      ]},
      { id:"import-express", title:"Import Express", subtitle:"Choose the correct import statement for each task.", skill:"import and from...import", questions:[
        q("Which keyword brings a module into a program?",["include","using","import","attach"],2,"The import statement makes module functionality available.","It is the Python keyword."),
        q("Which statement imports only sqrt from math?",["import sqrt","from math import sqrt","include math.sqrt","math get sqrt"],1,"from module import name imports a selected name.","Read the statement from left to right."),
        q("Which statement imports math with the short alias m?",["import math as m","alias math m","from math as m","math = import m"],0,"The as keyword assigns an alias to the imported module.","Look for the as keyword.")
      ]},
      { id:"math-toolbox", title:"Math Toolbox", subtitle:"Use the right function from Python's math module.", skill:"math module", questions:[
        q("Which module provides sqrt()?",["random","math","turtle","csv"],1,"The math module provides mathematical functions including sqrt().","Square root is a maths operation."),
        q("What does math.sqrt(25) return?",["25.0","5.0","10.0","An error"],1,"The square root of 25 is 5, returned as a float.","Which number multiplied by itself is 25?"),
        q("Which statement correctly imports math before using math.sqrt(36)?",["import math","from sqrt import math","include math","math.open()"],0,"Import math makes the math module available under its module name.","Import the module first.")
      ]},
      { id:"random-game-lab", title:"Random Game Lab", subtitle:"Build fair dice and number-picking games.", skill:"random module", questions:[
        q("What does random.randint(1, 6) return?",["A decimal from 1 to 6","An integer from 1 through 6 inclusive","Only 1 or 6","A list of six numbers"],1,"randint includes both the lower and upper bounds.","Both endpoints count."),
        q("Which module should you import to use randint()?",["math","random","turtle","os"],1,"randint() is provided by the random module.","The function name gives a clue."),
        q("A dice has faces 1 to 6. Which call models one roll?",["random.randint(0, 6)","random.randint(1, 6)","random.randint(1, 7)","random.randint(6, 6)"],1,"The inclusive range 1 through 6 represents the six dice faces.","Use the exact face range.")
      ]},
      { id:"package-architect", title:"Package Architect", subtitle:"Organise a growing project into packages.", skill:"Packages and __init__.py", questions:[
        q("What is a Python package commonly used for?",["A folder that organises related modules","A single variable","A comment file","A Python error"],0,"A package groups related modules in a directory structure.","Think folder of related Python files."),
        q("What is the purpose of __init__.py in a traditional package?",["Start the operating system","Mark or initialise a package","Compile Python code","Store every function automatically"],1,"__init__.py can mark a directory as a package and run package initialisation code.","It is placed inside the package folder."),
        q("A project has separate modules for geometry and statistics. What is a package useful for?",["Grouping related modules","Changing all modules into images","Deleting imports","Replacing functions"],0,"Packages provide a structure for grouping related modules in larger projects.","Organise related files together.")
      ]}
    ]
  },
  17: {
    title: "Basic Object-Oriented Programming",
    intro: "Design objects for everyday systems: students, vehicles, library books and more using classes and methods.",
    games: [
      { id:"class-blueprint", title:"Class Blueprint Studio", subtitle:"Turn real-world things into class designs.", skill:"Classes and objects", questions:[
        q("What is a class in Python?",["A blueprint for creating objects","A loop","A file mode","A built-in exception"],0,"A class defines the structure and behaviour its objects can have.","Think of a blueprint."),
        q("What is an object?",["A comment","An instance of a class","A Python keyword","A module name"],1,"An object is an instance created from a class.","It is made from the blueprint."),
        q("Which keyword defines a class?",["object","define","class","new"],2,"Python uses the class keyword to define a class.","It is the keyword in the syntax.")
      ]},
      { id:"student-object-lab", title:"Student Object Lab", subtitle:"Create student objects and inspect their attributes.", skill:"self, attributes and __init__", questions:[
        q("What does self usually refer to inside an instance method?",["The current object","The parent module","The class file","The next object"],0,"self refers to the current instance and is used to access its attributes and methods.","It refers to this instance."),
        q("Which special method commonly initialises an object's attributes?",["__start__()","__init__()","__newfile__()","__main__()"],1,"__init__() is called to initialise an instance after it is created.","It runs during object initialisation."),
        q("In self.name = name, what does self.name represent?",["An attribute on the current object","A global module","A loop counter","A comment"],0,"self.name stores data as an attribute of the current instance.","The value belongs to the object.")
      ]},
      { id:"method-mission", title:"Method Mission", subtitle:"Give objects actions they can perform.", skill:"Methods and method calls", questions:[
        q("What is a method?",["A function defined inside a class","A variable outside Python","A file extension","An exception"],0,"A method is a function defined in a class and typically operates on its objects.","A class can contain functions."),
        q("If car is an object with a start method, how do you call it?",["Car.start","car.start()","start.car()","call start"],1,"Call an instance method through the object followed by parentheses.","Use the object name."),
        q("Why do instance methods commonly take self as their first parameter?",["To access the current object's data and methods","To import a module","To create a file","To stop inheritance"],0,"self provides access to the current instance inside the method.","The method needs its object.")
      ]},
      { id:"inheritance-tree", title:"Inheritance Tree", subtitle:"Reuse and extend behaviour across related classes.", skill:"Inheritance", questions:[
        q("What is inheritance?",["Deleting a class","Creating a class based on another class","Calling a function twice","Importing a file"],1,"Inheritance lets a new class reuse or extend features of an existing class.","One class derives from another."),
        q("A SportsCar class extends Car. What is Car in this relationship?",["The base or parent class","A method call","An object attribute","A package"],0,"Car is the base class from which SportsCar inherits.","It is the class being extended."),
        q("What is a benefit of inheritance?",["Reusing and extending existing behaviour","Making every variable global","Removing all methods","Preventing object creation"],0,"Inheritance can reduce duplicated code and model specialised versions of a class.","Reuse shared behaviour.")
      ]},
      { id:"oop-design-challenge", title:"Everyday OOP Design Challenge", subtitle:"Model a library and school system with objects.", skill:"Applying OOP concepts", questions:[
        q("For a LibraryBook class, which is a suitable attribute?",["title","repeat_forever()","import","except"],0,"A book's title is data that can be stored as an attribute.","Choose information about the book."),
        q("For a BankAccount class, which is a suitable method?",["deposit()","balance_is_blue","class",".py"],0,"deposit() represents an action an account can perform.","Choose an action."),
        q("Which expression creates an object of a class named Car?",["Car","new Car","Car()","class Car"],2,"Calling the class name with parentheses creates an instance.","Use the class like a constructor.")
      ]}
    ]
  }
};

export default function ChapterGames16to17({ chapterNumber }: { chapterNumber: 16 | 17 }) {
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
