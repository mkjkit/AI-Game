"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Gamepad2, Lightbulb, RotateCcw, Trophy } from "lucide-react";

type Question = { prompt: string; options: string[]; answer: string; explanation: string; hint: string };
type Game = { id: string; title: string; subtitle: string; skill: string; questions: Question[] };
type Pack = { title: string; intro: string; games: Game[] };

const packs: Record<number, Pack> = {
  6: {
    title: "Strings, Lists, and Arrays in Python",
    intro: "Play with text, collections, indexing, slicing and numerical arrays through everyday data challenges.",
    games: [
      { id:"string-sleuth", title:"String Sleuth", subtitle:"Decode messages and inspect characters.", skill:"Characters and strings", questions:[
        {prompt:"What is the length of the string 'PYTHON'?",options:["5","6","7","8"],answer:"6",explanation:"There are six characters in PYTHON. Python's len() counts characters.",hint:"Count each letter once."},
        {prompt:"What is 'school'[0] in Python?",options:["s","c","l","school"],answer:"s",explanation:"Python strings use zero-based indexing, so index 0 is the first character.",hint:"The first index is zero."},
        {prompt:"What does 'cat'.upper() return?",options:["cat","Cat","CAT","Error"],answer:"CAT",explanation:"upper() returns a copy of the string with letters converted to uppercase.",hint:"Think of capital letters."}
      ]},
      {id:"slice-chef",title:"String Slice Chef",subtitle:"Cut names and words into useful pieces.",skill:"String slicing",questions:[
        {prompt:"What is 'COMPUTER'[1:4]?",options:["COM","OMP","MPU","OMPU"],answer:"OMP",explanation:"The slice starts at index 1 and stops before index 4: O, M, P.",hint:"The stop index is excluded."},
        {prompt:"What does 'PYTHON'[-1] return?",options:["P","Y","N","Error"],answer:"N",explanation:"Index -1 refers to the last character.",hint:"Negative indexing counts from the end."},
        {prompt:"What is 'banana'.count('a')?",options:["1","2","3","4"],answer:"3",explanation:"The letter a appears three times in banana.",hint:"Count each occurrence of a."}
      ]},
      {id:"list-market",title:"List Market Manager",subtitle:"Manage shopping items, positions and updates.",skill:"Python lists and methods",questions:[
        {prompt:"Given items=['rice','milk','bread'], what is items[1]?",options:["rice","milk","bread","1"],answer:"milk",explanation:"List indexing starts at zero: index 1 is the second item.",hint:"Index 0 is rice."},
        {prompt:"Which list method adds an item at the end?",options:["append()","remove()","sort()","count()"],answer:"append()",explanation:"append(value) adds one element to the end of a list.",hint:"The method name means attach at the end."},
        {prompt:"What is len([4,8,12,16])?",options:["3","4","8","16"],answer:"4",explanation:"The list contains four elements.",hint:"len() counts elements, not their sum."}
      ]},
      {id:"index-treasure",title:"Index Treasure Hunt",subtitle:"Find hidden values using positions and slices.",skill:"Indexing and slicing lists",questions:[
        {prompt:"For a=[10,20,30,40,50], what is a[-2]?",options:["20","30","40","50"],answer:"40",explanation:"-1 is 50 and -2 is 40.",hint:"Count backwards from the last item."},
        {prompt:"For a=[2,4,6,8,10], what is a[1:4]?",options:["[2,4,6]","[4,6,8]","[4,6,8,10]","[2,4,6,8]"],answer:"[4,6,8]",explanation:"Indices 1, 2 and 3 are included; index 4 is excluded.",hint:"Start included, stop excluded."},
        {prompt:"What does a[::2] select from [1,2,3,4,5]?",options:["[1,2,3]","[2,4]","[1,3,5]","[5,3,1]"],answer:"[1,3,5]",explanation:"A step of 2 selects every second element, beginning at index 0.",hint:"Indices 0, 2 and 4."}
      ]},
      {id:"array-lab",title:"NumPy Array Lab",subtitle:"Explore numerical arrays and vector calculations.",skill:"NumPy arrays",questions:[
        {prompt:"Which function creates a NumPy array from a Python list?",options:["array()","append()","range()","print()"],answer:"array()",explanation:"numpy.array([...]) constructs an ndarray from sequence data.",hint:"The function shares its name with the data structure."},
        {prompt:"If x=array([1,2,3]), what is x**2?",options:["[1,2,3]","[1,4,9]","[2,4,6]","[1,8,27]"],answer:"[1,4,9]",explanation:"NumPy applies the power operation element by element.",hint:"Square each element separately."},
        {prompt:"What shape does zeros((2,3)) create?",options:["2 rows and 3 columns","3 rows and 2 columns","6 rows","A one-dimensional array"],answer:"2 rows and 3 columns",explanation:"The shape tuple is (rows, columns), giving a 2 by 3 array.",hint:"Read the dimensions in the order supplied."}
      ]}
    ]
  },
  7: {
    title: "Program Structures",
    intro: "Control the flow of a program using sequential statements, decisions and loops.",
    games: [
      {id:"sequence-builder",title:"Sequence Builder",subtitle:"Arrange instructions in the correct execution order.",skill:"Simple sequential statements",questions:[
        {prompt:"In a sequential program, which statement runs first?",options:["The last statement","The first statement","A random statement","The longest statement"],answer:"The first statement",explanation:"Sequential statements execute in the order in which they appear.",hint:"Sequence means one after another."},
        {prompt:"What is printed by x=4; x=x+3; print(x)?",options:["3","4","7","12"],answer:"7",explanation:"x starts at 4, then 3 is added, so print displays 7.",hint:"Trace the value after every statement."},
        {prompt:"Which construct is used to swap values safely with a temporary variable?",options:["Store a in temp, assign b to a, then temp to b","Set a=b twice","Delete both variables","Print a and b"],answer:"Store a in temp, assign b to a, then temp to b",explanation:"The temporary variable preserves the original value of a while the swap happens.",hint:"Do not overwrite a before saving its value."}
      ]},
      {id:"if-else-city",title:"If-Else City Controller",subtitle:"Make decisions for traffic lights and daily situations.",skill:"Conditional flow",questions:[
        {prompt:"A ticket is free for age below 5. What condition checks this?",options:["age < 5","age > 5","age == 50","age != 5"],answer:"age < 5",explanation:"The less-than comparison is true only for ages below 5.",hint:"Below means less than."},
        {prompt:"If score=75, what is printed by if score>=40: print('Pass') else: print('Try')?",options:["Pass","Try","75","Nothing"],answer:"Pass",explanation:"75 is greater than or equal to 40, so the if branch runs.",hint:"Evaluate the condition first."},
        {prompt:"Which keyword provides an additional condition after if?",options:["repeat","elif","then","case"],answer:"elif",explanation:"elif means else-if and allows another condition to be tested.",hint:"It combines else and if."}
      ]},
      {id:"loop-counter",title:"Loop Counter Challenge",subtitle:"Count steps, repetitions and totals.",skill:"for and while loops",questions:[
        {prompt:"How many times does for i in range(5) run?",options:["4","5","6","Infinite"],answer:"5",explanation:"range(5) produces 0,1,2,3,4: five values.",hint:"The stop value is not included."},
        {prompt:"What is the sum of numbers from 1 to 4?",options:["6","8","10","12"],answer:"10",explanation:"1+2+3+4 = 10.",hint:"Add each value in the loop."},
        {prompt:"Which loop is often suitable when repetition continues until a condition changes?",options:["while","if","def","import"],answer:"while",explanation:"A while loop repeats as long as its condition remains True.",hint:"It checks a condition on each iteration."}
      ]},
      {id:"range-rally",title:"Range Rally",subtitle:"Predict the values generated by range().",skill:"range(start, stop, step)",questions:[
        {prompt:"What values are generated by list(range(2,6))?",options:["[2,3,4,5]","[2,3,4,5,6]","[1,2,3,4,5]","[3,4,5,6]"],answer:"[2,3,4,5]",explanation:"The start is included and the stop value 6 is excluded.",hint:"Remember the stop boundary."},
        {prompt:"What does list(range(10,4,-2)) produce?",options:["[10,8,6]","[10,8,6,4]","[4,6,8,10]","[10,9,8,7,6,5]"],answer:"[10,8,6]",explanation:"The step is -2 and the stop value 4 is excluded.",hint:"Move down by two each time."},
        {prompt:"How many values are in range(1,10,3)?",options:["2","3","4","9"],answer:"3",explanation:"The sequence is 1, 4, 7; the next value 10 is the excluded stop.",hint:"Write out the sequence."}
      ]},
      {id:"debug-loop",title:"Debug the Loop",subtitle:"Spot infinite loops and off-by-one mistakes.",skill:"Loop tracing and control",questions:[
        {prompt:"What must change in a while loop to avoid repeating forever when i starts at 0 and condition is i<5?",options:["Update i inside the loop","Delete the condition","Set i to 0 again every time","Use print only"],answer:"Update i inside the loop",explanation:"The loop variable must progress so the condition eventually becomes False.",hint:"Ask what makes i reach 5."},
        {prompt:"What does break do inside a loop?",options:["Skips only the current iteration","Exits the loop immediately","Restarts the program","Pauses forever"],answer:"Exits the loop immediately",explanation:"break terminates the nearest enclosing loop.",hint:"Break means stop this loop."},
        {prompt:"What does continue do?",options:["Ends the whole program","Skips to the next iteration","Repeats the same statement forever","Exits every loop"],answer:"Skips to the next iteration",explanation:"continue skips the remaining statements in the current iteration and proceeds to the next one.",hint:"It continues with the next round."}
      ]}
    ]
  },
  8: {
    title: "Functions in Python",
    intro: "Build reusable tools, understand parameters and return values, and solve patterns using recursion.",
    games: [
      {id:"function-factory",title:"Function Factory",subtitle:"Choose the right function structure for reusable tasks.",skill:"Defining and calling functions",questions:[
        {prompt:"Which keyword defines a function in Python?",options:["function","def","make","return"],answer:"def",explanation:"A Python function definition begins with the def keyword.",hint:"It is a three-letter keyword."},
        {prompt:"What does greet() do when called after its definition?",options:["Executes the function body","Deletes the function","Renames Python","Imports a module"],answer:"Executes the function body",explanation:"A function call runs the statements in its body.",hint:"Calling a function means asking it to run."},
        {prompt:"Why are functions useful?",options:["They allow code reuse and organisation","They remove all variables","They make every program shorter than one line","They stop errors automatically"],answer:"They allow code reuse and organisation",explanation:"Functions package a task so it can be called from multiple places.",hint:"Think of a reusable recipe."}
      ]},
      {id:"parameter-puzzle",title:"Parameter Puzzle",subtitle:"Match inputs to function parameters.",skill:"Arguments and parameters",questions:[
        {prompt:"In def square(n): return n*n, what is n?",options:["A parameter","A module","A keyword","A loop"],answer:"A parameter",explanation:"n is the parameter that receives the argument supplied during a call.",hint:"It appears inside the function definition."},
        {prompt:"What does square(4) return for that function?",options:["8","12","16","44"],answer:"16",explanation:"The function returns 4 multiplied by 4.",hint:"Square means multiply the number by itself."},
        {prompt:"In add(3,5), how many positional arguments are passed?",options:["1","2","3","5"],answer:"2",explanation:"The call supplies two values: 3 and 5.",hint:"Count the values inside the parentheses."}
      ]},
      {id:"return-vs-print",title:"Return or Print?",subtitle:"Understand the difference between displaying and returning a result.",skill:"Return values",questions:[
        {prompt:"Which keyword sends a value back from a function?",options:["print","return","input","yield"],answer:"return",explanation:"return ends the function call and sends the specified value to the caller.",hint:"The keyword describes sending something back."},
        {prompt:"A function only executes print(5) and has no return statement. What does it return?",options:["5","0","None","True"],answer:"None",explanation:"A Python function without an explicit return value returns None.",hint:"Displaying a value is not the same as returning it."},
        {prompt:"Which expression can store the result of a function call?",options:["answer = add(2,3)","print = add","def = add(2,3)","return = answer"],answer:"answer = add(2,3)",explanation:"The returned value can be assigned to a variable.",hint:"Use assignment on the left of the function call."}
      ]},
      {id:"recursion-stairs",title:"Recursive Staircase",subtitle:"Solve a problem by reducing it to a smaller version.",skill:"Recursive functions and base cases",questions:[
        {prompt:"What is essential to stop a recursive function from calling itself forever?",options:["A base case","A print statement","A global variable","A longer function name"],answer:"A base case",explanation:"The base case handles the simplest input and stops further recursive calls.",hint:"A recursive process needs a stopping condition."},
        {prompt:"For factorial, what is 0! commonly defined as?",options:["0","1","-1","Undefined"],answer:"1",explanation:"The factorial base case is 0! = 1.",hint:"This makes the recursive factorial rule work consistently."},
        {prompt:"If factorial(n) calls factorial(n-1), what happens to n at each recursive step?",options:["It decreases by 1","It increases by 1","It stays the same","It becomes a string"],answer:"It decreases by 1",explanation:"The problem size gets smaller until the base case is reached.",hint:"Follow the expression n-1."}
      ]},
      {id:"fibonacci-workshop",title:"Fibonacci Workshop",subtitle:"Discover recursive number patterns.",skill:"Recursive sequences",questions:[
        {prompt:"If the sequence starts 0, 1 and each next term is the sum of the previous two, what is the next term?",options:["1","2","3","4"],answer:"1",explanation:"0 + 1 = 1, so the sequence begins 0, 1, 1.",hint:"Add the two most recent terms."},
        {prompt:"What is the sixth term if counting the sequence as 0,1,1,2,3,5?",options:["3","5","8","13"],answer:"5",explanation:"The listed terms are positions 1 through 6, and the sixth is 5.",hint:"Count from the first displayed zero."},
        {prompt:"In a recursive Fibonacci function, which pair of smaller calls is commonly made?",options:["fib(n-1) and fib(n-2)","fib(n+1) and fib(n+2)","fib(n) twice","fib(0) and fib(0) only"],answer:"fib(n-1) and fib(n-2)",explanation:"Each term is defined as the sum of the two preceding terms.",hint:"The recurrence uses the two previous positions."}
      ]}
    ]
  },
  9: {
    title: "Solving Problems Using Python",
    intro: "Apply algorithms to prime numbers, efficient searching and sorting real-world data.",
    games: [
      {id:"prime-detective",title:"Prime Number Detective",subtitle:"Separate prime numbers from composite numbers.",skill:"Primality testing",questions:[
        {prompt:"Which number is prime?",options:["21","27","29","33"],answer:"29",explanation:"29 has no positive divisors other than 1 and 29.",hint:"Test divisibility by small primes."},
        {prompt:"Why is 1 not considered a prime number?",options:["It has only one positive divisor","It is odd","It is too small for Python","It is divisible by 2"],answer:"It has only one positive divisor",explanation:"A prime number must have exactly two distinct positive divisors: 1 and itself.",hint:"Prime numbers need exactly two positive factors."},
        {prompt:"To test whether n is prime, why is checking divisors up to √n sufficient?",options:["A composite number has a factor no larger than √n","All primes are below √n","Python cannot calculate larger values","Square roots are always integers"],answer:"A composite number has a factor no larger than √n",explanation:"If both factors were greater than √n, their product would exceed n.",hint:"Think about factor pairs whose product is n."}
      ]},
      {id:"factor-hunter",title:"Factor Hunter",subtitle:"Find divisors and use them to reason about numbers.",skill:"Factors and divisibility",questions:[
        {prompt:"Which list contains all positive factors of 12?",options:["1,2,3,4,6,12","1,2,4,8,12","2,3,4,6","1,3,5,12"],answer:"1,2,3,4,6,12",explanation:"Each listed number divides 12 without a remainder.",hint:"Check which integers divide 12 exactly."},
        {prompt:"What is the smallest prime factor of 91?",options:["3","5","7","13"],answer:"7",explanation:"91 = 7 × 13.",hint:"Test divisibility by 7 and 13."},
        {prompt:"A number has exactly two positive factors. What kind of number is it?",options:["Composite","Prime","Even","Square"],answer:"Prime",explanation:"Having exactly two positive divisors is the definition of a prime number.",hint:"One factor is 1 and the other is itself."}
      ]},
      {id:"search-sprint",title:"Search Sprint",subtitle:"Find a target efficiently in a sorted list.",skill:"Linear and binary search",questions:[
        {prompt:"In linear search, how are elements checked?",options:["One by one until found or list ends","Only the middle element","Always from largest to smallest","All at the exact same time"],answer:"One by one until found or list ends",explanation:"Linear search examines elements sequentially.",hint:"Linear means along the list."},
        {prompt:"Binary search is most directly suited to which data?",options:["An unsorted list","A sorted list","A list of images only","An empty list only"],answer:"A sorted list",explanation:"Binary search uses ordering to discard half of the remaining search interval.",hint:"It needs to know which half can contain the value."},
        {prompt:"In a sorted list of 1000 elements, binary search reduces the remaining range by approximately what factor per step?",options:["2","3","10","100"],answer:"2",explanation:"Each comparison halves the candidate range.",hint:"It repeatedly divides the interval into two."}
      ]},
      {id:"sorting-studio",title:"Sorting Studio",subtitle:"Put marks, prices and scores in order.",skill:"Sorting algorithms and order",questions:[
        {prompt:"Which is ascending order?",options:["9,7,5,3","1,3,5,7","7,1,5,3","3,2,4,1"],answer:"1,3,5,7",explanation:"Ascending order moves from smallest to largest.",hint:"The values should increase from left to right."},
        {prompt:"What does Python's list.sort() do by default?",options:["Sorts in ascending order in place","Sorts descending and returns a new list","Deletes duplicates","Randomises the list"],answer:"Sorts in ascending order in place",explanation:"sort() changes the list itself and defaults to ascending order.",hint:"In-place means the original list is changed."},
        {prompt:"Which keyword argument requests descending order with list.sort()?",options:["reverse=True","descending=True","backward=1","order='down'"],answer:"reverse=True",explanation:"list.sort(reverse=True) sorts from largest to smallest.",hint:"The argument reverses the normal ordering."}
      ]},
      {id:"algorithm-choice",title:"Algorithm Choice Challenge",subtitle:"Choose a suitable method and reason about efficiency.",skill:"Algorithm selection and testing",questions:[
        {prompt:"You need to find one name in a short unsorted class list. Which simple method works?",options:["Linear search","Binary search without sorting","Bubble sort only","Recursion is compulsory"],answer:"Linear search",explanation:"Linear search works on unsorted data and is straightforward for a short list.",hint:"You can inspect each name in turn."},
        {prompt:"Why should you test a program with edge cases such as an empty list or the number 1?",options:["To reveal cases ordinary examples may miss","To make code longer","To avoid writing an algorithm","To change Python syntax"],answer:"To reveal cases ordinary examples may miss",explanation:"Boundary and unusual inputs help uncover logic errors.",hint:"Think about unusual but valid inputs."},
        {prompt:"What is a good workflow before writing code for a problem?",options:["Understand problem, design algorithm, then code and test","Code immediately without thinking","Only copy another program","Print random answers"],answer:"Understand problem, design algorithm, then code and test",explanation:"The chapter recommends thinking through the problem and algorithm before implementation.",hint:"Plan before implementation."}
      ]}
    ]
  }
};

export default function ChapterGames({ chapterNumber }: { chapterNumber: 6 | 7 | 8 | 9 }) {
  const pack = packs[chapterNumber];
  const [activeId,setActiveId]=useState<string|null>(null);
  const [questionIndex,setQuestionIndex]=useState(0);
  const [selected,setSelected]=useState("");
  const [checked,setChecked]=useState(false);
  const [showHint,setShowHint]=useState(false);
  const [correctCount,setCorrectCount]=useState(0);
  const [scores,setScores]=useState<Record<string,number>>({});
  const [completed,setCompleted]=useState<string[]>([]);
  const activeGame=pack.games.find(g=>g.id===activeId)??null;
  const question=activeGame?.questions[questionIndex]??null;
  const totalPoints=useMemo(()=>Object.values(scores).reduce((a,b)=>a+b,0),[scores]);
  function openGame(id:string){setActiveId(id);setQuestionIndex(0);setSelected("");setChecked(false);setShowHint(false);setCorrectCount(0);}
  function resetGame(){setQuestionIndex(0);setSelected("");setChecked(false);setShowHint(false);setCorrectCount(0);}
  function checkAnswer(){if(!question||!selected||checked)return;setChecked(true);if(selected===question.answer)setCorrectCount(v=>v+1);}
  function nextQuestion(){
    if(!activeGame||!question)return;
    if(questionIndex+1<activeGame.questions.length){setQuestionIndex(v=>v+1);setSelected("");setChecked(false);setShowHint(false);}
    else {const score=correctCount*10+(selected===question.answer?10:0);setScores(old=>({...old,[activeGame.id]:score}));setCompleted(old=>old.includes(activeGame.id)?old:[...old,activeGame.id]);setActiveId(null);setSelected("");setChecked(false);}
  }
  if(!activeGame||!question)return <section className="space-y-5">
    <div className="rounded-2xl bg-gradient-to-r from-indigo-950 via-blue-900 to-cyan-800 p-6 text-white sm:p-8"><p className="text-xs font-bold uppercase tracking-[.18em] text-cyan-200">Chapter {chapterNumber} · Game zone</p><h2 className="mt-2 text-2xl font-bold sm:text-3xl">{pack.title}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">{pack.intro}</p><div className="mt-5 flex flex-wrap gap-4 text-sm"><span className="inline-flex items-center gap-2"><Trophy size={16}/> {completed.length}/5 games completed</span><span>{totalPoints} points earned</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-cyan-300" style={{width:(completed.length/5*100)+"%"}}/></div></div>
    <div className="grid gap-4 md:grid-cols-2">{pack.games.map((g,i)=><button key={g.id} type="button" onClick={()=>openGame(g.id)} className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"><div className="flex items-center justify-between gap-3"><span className="rounded-xl bg-blue-50 p-3 text-blue-800"><Gamepad2 size={22}/></span>{completed.includes(g.id)?<span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700"><CheckCircle2 size={13}/> Completed · {scores[g.id]??0}/30</span>:<span className="text-xs font-semibold text-slate-400">GAME {i+1}</span>}</div><h3 className="mt-4 text-lg font-bold text-slate-900">{g.title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{g.subtitle}</p><p className="mt-3 text-xs font-semibold text-blue-700">{g.skill}</p><p className="mt-4 text-sm font-semibold text-slate-800 group-hover:text-blue-700">{completed.includes(g.id)?"Play again":"Start game"} →</p></button>)}</div>
  </section>;
  const isCorrect=selected===question.answer;
  return <section className="space-y-4"><button type="button" onClick={()=>setActiveId(null)} className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700"><ArrowLeft size={16}/> All Chapter {chapterNumber} games</button><div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-blue-700">Chapter {chapterNumber} · Game mission</p><h2 className="mt-1 text-2xl font-bold text-slate-900">{activeGame.title}</h2><p className="mt-2 text-sm text-slate-600">{activeGame.subtitle}</p></div><button type="button" onClick={resetGame} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600"><RotateCcw size={14}/> Restart</button></div><div className="mt-6 flex items-center justify-between text-xs font-semibold text-slate-500"><span>Question {questionIndex+1} of {activeGame.questions.length}</span><span>{correctCount*10} points so far</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{width:((questionIndex+1)/activeGame.questions.length*100)+"%"}}/></div><div className="mt-6 rounded-xl bg-slate-50 p-4 sm:p-5"><h3 className="text-lg font-semibold leading-7 text-slate-900">{question.prompt}</h3></div><div className="mt-4 grid gap-3">{question.options.map((option,i)=><button key={option} type="button" disabled={checked} onClick={()=>setSelected(option)} className={"rounded-xl border p-4 text-left text-sm font-medium transition "+(selected===option?"border-blue-500 bg-blue-50 text-blue-950":"border-slate-200 text-slate-700 hover:border-blue-300")+(checked&&option===question.answer?" border-green-500 bg-green-50 text-green-950":"")+(checked&&selected===option&&!isCorrect?" border-amber-400 bg-amber-50 text-amber-950":"")}><span className="mr-3 inline-grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-xs font-bold">{String.fromCharCode(65+i)}</span>{option}</button>)}</div><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={()=>setShowHint(v=>!v)} disabled={checked} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-40"><Lightbulb size={15}/>{showHint?"Hide hint":"Show hint"}</button><button type="button" onClick={checkAnswer} disabled={!selected||checked} className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40">Check answer</button></div>{showHint&&!checked&&<p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Hint: {question.hint}</p>}{checked&&<div role="status" className={"mt-4 rounded-xl border p-4 text-sm "+(isCorrect?"border-green-200 bg-green-50 text-green-900":"border-amber-200 bg-amber-50 text-amber-950")}><p className="font-bold">{isCorrect?"Correct! +10 points":"Not quite — learn and try the next one."}</p><p className="mt-1 leading-6">{question.explanation}</p><button type="button" onClick={nextQuestion} className="mt-3 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white">{questionIndex+1<activeGame.questions.length?"Next question":"Finish game"}</button></div>}</div></section>;
}
