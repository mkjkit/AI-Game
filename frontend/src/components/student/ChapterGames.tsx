"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Gamepad2, Lightbulb, RotateCcw, Trophy } from "lucide-react";

type Question = { prompt: string; options: string[]; answer: string; explanation: string; hint: string };
type Game = { id: string; title: string; subtitle: string; skill: string; questions: Question[] };
type ChapterPack = { title: string; intro: string; games: Game[] };

const packs: Record<number, ChapterPack> = {
  2: {
    title: "Problem Solving Using Computers",
    intro: "Think like a computer scientist: break a problem into clear steps, compare data carefully and test an algorithm.",
    games: [
      { id: "tallest", title: "Tallest Student Detective", subtitle: "Find the tallest student using a comparison algorithm.", skill: "Comparison algorithm", questions: [
        { prompt: "Heights are A=150 cm, B=162 cm, C=158 cm and D=170 cm. Which student is tallest?", options: ["A", "B", "C", "D"], answer: "D", explanation: "170 cm is the largest height, so D is tallest.", hint: "Compare the four numbers and keep the largest." },
        { prompt: "You have checked A and B. The taller is B (162 cm). Next compare B with C (158 cm). Who remains tallest?", options: ["A", "B", "C", "Nobody"], answer: "B", explanation: "162 is greater than 158, so B remains the current tallest.", hint: "Keep the winner from the previous comparison." },
        { prompt: "For 8 students, how many pairwise comparisons does the simple sequential method make?", options: ["7", "8", "16", "4"], answer: "7", explanation: "Start with the first student; each of the remaining 7 students needs one comparison.", hint: "For n items, this method makes n−1 comparisons." }
      ]},
      { id: "algorithm", title: "Algorithm Architect", subtitle: "Put everyday tasks into a precise, executable order.", skill: "Step-by-step instructions", questions: [
        { prompt: "Which is the best first step for an algorithm that calculates the total cost of 3 identical notebooks?", options: ["Display the total", "Read the price of one notebook", "Multiply by 3", "Close the program"], answer: "Read the price of one notebook", explanation: "The algorithm must obtain the input price before calculating.", hint: "An algorithm needs input before processing." },
        { prompt: "Choose the correct order for calculating a shop bill.", options: ["Print bill → read prices → add prices", "Read prices → add prices → display total", "Add prices → display total → read prices", "Display total → add prices → read prices"], answer: "Read prices → add prices → display total", explanation: "First collect the data, then process it, then show the result.", hint: "Input, processing, output." },
        { prompt: "Why should an algorithm have clear, unambiguous steps?", options: ["Computers guess missing steps", "Computers follow specified instructions", "It makes the screen colourful", "It removes the need for testing"], answer: "Computers follow specified instructions", explanation: "A computer can only carry out instructions that are stated precisely.", hint: "A computer does not infer what you meant." }
      ]},
      { id: "coin", title: "Defective Coin Lab", subtitle: "Use balance-scale reasoning to locate an unusual coin.", skill: "Logic and decision trees", questions: [
        { prompt: "You have 3 coins and one is known to be lighter. What is the most direct first weighing?", options: ["Weigh coin 1 against coin 2", "Weigh all 3 together", "Weigh coin 1 twice", "No weighing can help"], answer: "Weigh coin 1 against coin 2", explanation: "If one side is lighter, that coin is defective; if balanced, coin 3 is defective.", hint: "A balance scale has three possible outcomes: left, right or balanced." },
        { prompt: "A balance scale is level when coin A is compared with coin B. One of A, B, C is known to be lighter. Which is defective?", options: ["A", "B", "C", "Cannot tell"], answer: "C", explanation: "Equal weights for A and B leave C as the known lighter coin.", hint: "Use the fact that exactly one coin is lighter." },
        { prompt: "What should a good algorithm do after each weighing?", options: ["Ignore the result", "Choose the next step based on the result", "Repeat forever", "Change the coin labels"], answer: "Choose the next step based on the result", explanation: "A decision tree branches according to the outcome of each test.", hint: "The next action depends on the observation." }
      ]},
      { id: "search", title: "Treasure Number Search", subtitle: "Find a target number with an organised search strategy.", skill: "Searching and comparisons", questions: [
        { prompt: "A sorted list is [2, 5, 8, 12, 17, 21, 30]. Which value is in the middle?", options: ["5", "8", "12", "17"], answer: "12", explanation: "There are three values before 12 and three after it.", hint: "Count from either end." },
        { prompt: "When searching a sorted list by checking the middle and discarding half, what is this strategy called?", options: ["Random search", "Binary search", "Manual sorting", "Guess-and-print"], answer: "Binary search", explanation: "Binary search repeatedly halves the remaining sorted search interval.", hint: "The name refers to splitting into two parts." },
        { prompt: "Why does binary search require sorted data?", options: ["So it can decide which half may contain the target", "To make numbers larger", "To remove duplicate values automatically", "Because Python only reads sorted lists"], answer: "So it can decide which half may contain the target", explanation: "Ordering tells us whether to continue left or right after a middle comparison.", hint: "The direction depends on order." }
      ]},
      { id: "route", title: "School Bus Route Planner", subtitle: "Build a repeatable route plan and minimise unnecessary travel.", skill: "Planning and optimisation", questions: [
        { prompt: "A bus must visit stops A, B and C once. What information is essential before choosing the shortest route?", options: ["Distances between stops", "The colour of the bus", "Students' favourite subjects", "The bus driver's birthday"], answer: "Distances between stops", explanation: "Route length can only be compared when travel distances are known.", hint: "Think about what quantity is being minimised." },
        { prompt: "A route has segments of 2 km, 3 km and 4 km. What is its total distance?", options: ["7 km", "8 km", "9 km", "10 km"], answer: "9 km", explanation: "2 + 3 + 4 = 9 km.", hint: "Add every segment once." },
        { prompt: "What makes a route-planning procedure an algorithm?", options: ["It uses clear steps and a defined goal", "It changes its goal randomly", "It has no input", "It never produces an answer"], answer: "It uses clear steps and a defined goal", explanation: "An algorithm is a finite, clear sequence of steps to solve a problem.", hint: "Recall the definition of an algorithm." }
      ]}
    ]
  },
  3: {
    title: "Integers in Computers",
    intro: "Explore place value, number bases and how Python represents and calculates with integers.",
    games: [
      { id: "binary", title: "Binary Number Converter", subtitle: "Convert decimal numbers into the computer's base-2 language.", skill: "Decimal to binary", questions: [
        { prompt: "What is decimal 5 in binary?", options: ["100", "101", "110", "111"], answer: "101", explanation: "5 = 1×4 + 0×2 + 1×1, so binary is 101.", hint: "Use place values 4, 2 and 1." },
        { prompt: "What is binary 1101 in decimal?", options: ["11", "12", "13", "14"], answer: "13", explanation: "8 + 4 + 0 + 1 = 13.", hint: "Multiply each bit by its power of 2." },
        { prompt: "How many different values can 4 binary bits represent?", options: ["4", "8", "16", "32"], answer: "16", explanation: "Four bits give 2⁴ = 16 combinations, from 0000 to 1111.", hint: "Use 2 raised to the number of bits." }
      ]},
      { id: "place", title: "Place-Value Builder", subtitle: "Build numbers using weighted digit positions.", skill: "Powers and place value", questions: [
        { prompt: "In decimal 472, what is the value contributed by digit 7?", options: ["7", "70", "700", "7000"], answer: "70", explanation: "The 7 is in the tens place: 7 × 10¹ = 70.", hint: "Read the position from right to left." },
        { prompt: "What is the value of binary 1011?", options: ["9", "10", "11", "13"], answer: "11", explanation: "1×8 + 0×4 + 1×2 + 1×1 = 11.", hint: "Binary place values are 8, 4, 2 and 1." },
        { prompt: "Which is the largest 3-bit unsigned binary number?", options: ["101", "110", "111", "1000"], answer: "111", explanation: "Three bits range from 000 to 111, which is decimal 7.", hint: "All bits set to 1 gives the maximum." }
      ]},
      { id: "hex", title: "Hexadecimal Code Breaker", subtitle: "Decode base-16 numbers used in computing.", skill: "Hexadecimal numbers", questions: [
        { prompt: "In hexadecimal, what decimal value does A represent?", options: ["8", "9", "10", "11"], answer: "10", explanation: "Hexadecimal uses digits 0–9 and letters A–F for values 10–15.", hint: "A is the first letter after 9." },
        { prompt: "What is hexadecimal 10 in decimal?", options: ["10", "12", "16", "20"], answer: "16", explanation: "1×16 + 0 = 16.", hint: "The left digit is in the sixteens place." },
        { prompt: "Which hexadecimal digit represents decimal 15?", options: ["D", "E", "F", "A"], answer: "F", explanation: "A=10, B=11, C=12, D=13, E=14 and F=15.", hint: "It is the last digit in the base-16 set." }
      ]},
      { id: "range", title: "Bit-Budget Challenge", subtitle: "Choose how many bits are needed to store a value.", skill: "Integer range", questions: [
        { prompt: "What is the maximum unsigned value stored in 8 bits?", options: ["127", "128", "255", "256"], answer: "255", explanation: "Eight bits give 2⁸ = 256 patterns, representing 0 through 255.", hint: "Maximum is 2ⁿ − 1." },
        { prompt: "What is the minimum number of bits needed to represent decimal 15 as an unsigned integer?", options: ["3", "4", "5", "15"], answer: "4", explanation: "15 is 1111 in binary, which needs four bits.", hint: "Check the binary form of 15." },
        { prompt: "How many patterns can 5 bits represent?", options: ["10", "16", "25", "32"], answer: "32", explanation: "2⁵ = 32 distinct bit patterns.", hint: "Each bit doubles the number of patterns." }
      ]},
      { id: "python", title: "Python Integer Arcade", subtitle: "Predict integer arithmetic and Python's number conversion.", skill: "Python int and operators", questions: [
        { prompt: "What is the result of 17 // 5 in Python?", options: ["2", "3", "3.4", "4"], answer: "3", explanation: "Floor division // returns the whole-number quotient.", hint: "17 divided by 5 is 3 remainder 2." },
        { prompt: "What is 17 % 5 in Python?", options: ["2", "3", "3.4", "5"], answer: "2", explanation: "% returns the remainder after division.", hint: "17 = 5×3 + 2." },
        { prompt: "What does int(8.9) return in Python?", options: ["8", "9", "8.9", "10"], answer: "8", explanation: "int() truncates the fractional part; it does not round to the nearest integer.", hint: "Remove the part after the decimal point." }
      ]}
    ]
  },
  4: {
    title: "Real Numbers in Computers",
    intro: "Discover decimal fractions, binary fractions, floating-point precision and Python's real-number calculations.",
    games: [
      { id: "fraction", title: "Fraction-to-Binary Lab", subtitle: "Explore how fractional values are represented in base 2.", skill: "Binary fractions", questions: [
        { prompt: "What is decimal 0.5 in binary?", options: ["0.1", "0.01", "0.11", "1.0"], answer: "0.1", explanation: "The first binary fractional place is 1/2, so 0.1₂ = 0.5₁₀.", hint: "The first place after the binary point has weight 1/2." },
        { prompt: "What is binary 0.11 in decimal?", options: ["0.25", "0.5", "0.75", "1.5"], answer: "0.75", explanation: "1×1/2 + 1×1/4 = 0.75.", hint: "Add one-half and one-quarter." },
        { prompt: "Which decimal fraction has a finite binary representation?", options: ["0.5", "0.1", "0.3", "0.2"], answer: "0.5", explanation: "0.5 is exactly 1/2, represented as 0.1₂. Many tenths repeat in binary.", hint: "A denominator that is a power of 2 terminates in binary." }
      ]},
      { id: "precision", title: "Floating-Point Detective", subtitle: "Investigate why some decimal calculations are not exact.", skill: "Floating-point precision", questions: [
        { prompt: "Why can a computer show a tiny difference when calculating 0.1 + 0.2?", options: ["Some decimal fractions have repeating binary representations", "Addition is always inaccurate", "The keyboard changes the values", "Python cannot add decimals"], answer: "Some decimal fractions have repeating binary representations", explanation: "Finite floating-point storage approximates many decimal fractions, creating tiny rounding differences.", hint: "Think about converting one number base into another." },
        { prompt: "Which is the safest way to compare two floating-point results that may have rounding error?", options: ["Check whether their difference is within a small tolerance", "Always use ==", "Convert both to text", "Ignore the values"], answer: "Check whether their difference is within a small tolerance", explanation: "A tolerance-based comparison accounts for tiny representation errors.", hint: "Use an acceptable small error margin." },
        { prompt: "What does float.hex() help you inspect in Python?", options: ["Hexadecimal representation of a float", "The colour of a number", "The number of variables", "A file's extension"], answer: "Hexadecimal representation of a float", explanation: "float.hex() displays the exact stored floating-point value in a hexadecimal form.", hint: "The method name contains hex." }
      ]},
      { id: "rounding", title: "Rounding & Measurement Shop", subtitle: "Choose sensible precision for prices and measurements.", skill: "Rounding and approximation", questions: [
        { prompt: "Round 12.786 to two decimal places.", options: ["12.7", "12.78", "12.79", "12.80"], answer: "12.79", explanation: "The third decimal digit is 6, so the hundredths digit rounds up.", hint: "Look at the third digit after the decimal point." },
        { prompt: "A rope is 2.4 m long. How many centimetres is that?", options: ["24 cm", "204 cm", "240 cm", "2400 cm"], answer: "240 cm", explanation: "1 metre = 100 centimetres, so 2.4 × 100 = 240 cm.", hint: "Multiply metres by 100." },
        { prompt: "What does int(4.9) do in Python?", options: ["Returns 5", "Returns 4", "Returns 4.9", "Returns 0"], answer: "Returns 4", explanation: "int() truncates toward zero; round() is a different operation.", hint: "Do not confuse truncation with rounding." }
      ]},
      { id: "operators", title: "Expression Race", subtitle: "Predict arithmetic expressions using Python operator rules.", skill: "Arithmetic operators", questions: [
        { prompt: "What is the value of 2**3*4 in Python?", options: ["32", "64", "24", "16"], answer: "32", explanation: "Exponentiation happens first: 2**3 = 8, then 8×4 = 32.", hint: "Evaluate the power before multiplication." },
        { prompt: "What is the result of 2/3 in Python 3?", options: ["0", "0.666…", "1", "Error"], answer: "0.666…", explanation: "The / operator performs true division and returns a floating-point result.", hint: "Use /, not //." },
        { prompt: "What is 3*4/(5/6)?", options: ["2.5", "7.2", "14.4", "20"], answer: "14.4", explanation: "5/6 ≈ 0.8333; 12 ÷ (5/6) = 12×6/5 = 14.4.", hint: "Dividing by a fraction is multiplying by its reciprocal." }
      ]},
      { id: "functions", title: "Math Function Mission", subtitle: "Use common mathematical functions to solve practical tasks.", skill: "sqrt, exp, log and trigonometry", questions: [
        { prompt: "Which Python math function calculates the square root of 81?", options: ["math.pow(81)", "math.sqrt(81)", "math.log(81)", "math.exp(81)"], answer: "math.sqrt(81)", explanation: "math.sqrt(81) returns 9.0.", hint: "The function name is short for square root." },
        { prompt: "What is log10(100) equal to?", options: ["1", "2", "10", "100"], answer: "2", explanation: "10² = 100, so log base 10 of 100 is 2.", hint: "Ask: ten raised to which power gives 100?" },
        { prompt: "What is sin(π/2) in radians?", options: ["0", "0.5", "1", "-1"], answer: "1", explanation: "At π/2 radians (90 degrees), sine is 1.", hint: "Think of the unit circle at the top point." }
      ]}
    ]
  },
  5: {
    title: "Variables and Logic in Python",
    intro: "Practise assigning values, choosing meaningful names and evaluating Boolean expressions like a programmer.",
    games: [
      { id: "variables", title: "Variable Assignment Relay", subtitle: "Track how values move between variable names.", skill: "Assignment and reassignment", questions: [
        { prompt: "After x = 10 and then x = 5, what value is associated with x?", options: ["10", "5", "15", "50"], answer: "5", explanation: "The second assignment reassigns x to the new value 5.", hint: "The latest assignment determines the current value." },
        { prompt: "Given x=5 and y=6, what is z after z=x*y?", options: ["11", "30", "56", "1"], answer: "30", explanation: "z receives the product 5×6 = 30.", hint: "The * operator means multiplication." },
        { prompt: "In Python, what does x = 7 mean?", options: ["Check whether x equals 7", "Assign the value 7 to x", "Compare x with 7 and print", "Add 7 to x"], answer: "Assign the value 7 to x", explanation: "A single equals sign is the assignment operator; == tests equality.", hint: "Distinguish = from ==." }
      ]},
      { id: "names", title: "Variable Name Inspector", subtitle: "Spot valid and invalid Python identifiers.", skill: "Identifier naming rules", questions: [
        { prompt: "Which is a valid Python variable name?", options: ["3score", "student_name", "student-name", "total$"], answer: "student_name", explanation: "Names may start with a letter or underscore and contain letters, digits and underscores.", hint: "Avoid spaces, hyphens, symbols and leading digits." },
        { prompt: "Are total and Total the same variable name in Python?", options: ["Yes, always", "No, names are case-sensitive", "Only in notebooks", "Only for integers"], answer: "No, names are case-sensitive", explanation: "Uppercase and lowercase letters are distinct in Python identifiers.", hint: "Compare the first letter's case." },
        { prompt: "Which name is best for storing a student's height?", options: ["h", "x1", "student_height", "data"], answer: "student_height", explanation: "A descriptive name makes code easier to understand.", hint: "Choose the name that explains what the value represents." }
      ]},
      { id: "keywords", title: "Keyword Security Gate", subtitle: "Keep reserved Python words out of variable names.", skill: "Python keywords", questions: [
        { prompt: "Which word cannot be used as a variable name because it is a Python keyword?", options: ["score", "height", "while", "student_age"], answer: "while", explanation: "while is reserved for loop syntax and cannot be assigned as a variable.", hint: "Look for a word with a special role in Python syntax." },
        { prompt: "What happens if you try to assign True = 3?", options: ["True becomes 3", "A syntax error occurs", "Python creates a new keyword", "The value is rounded"], answer: "A syntax error occurs", explanation: "True is a reserved Boolean literal, not an ordinary identifier.", hint: "True and False are special Boolean values." },
        { prompt: "Which is a good way to check Python's reserved words in code?", options: ["Use keyword.kwlist", "Use math.pi", "Use print.list", "Use int.words"], answer: "Use keyword.kwlist", explanation: "Python's keyword module exposes the reserved words through kwlist.", hint: "There is a standard library module named keyword." }
      ]},
      { id: "boolean", title: "True or False Arena", subtitle: "Evaluate comparisons and Boolean values.", skill: "Boolean expressions", questions: [
        { prompt: "What is the result of 5 < 6?", options: ["True", "False", "6", "Error"], answer: "True", explanation: "5 is less than 6, so the comparison evaluates to True.", hint: "Read the expression as a question." },
        { prompt: "What is the result of 5 == 6?", options: ["True", "False", "11", "None"], answer: "False", explanation: "The equality operator checks whether both values are equal; 5 and 6 are not.", hint: "Two equals signs test equality." },
        { prompt: "Which operator means 'not equal to' in Python?", options: ["=", "==", "!=", ">="], answer: "!=", explanation: "!= returns True when the two compared values differ.", hint: "It combines an exclamation mark with equals." }
      ]},
      { id: "logic", title: "Logic Gate Puzzle", subtitle: "Combine conditions to make a simple decision system.", skill: "Boolean logic and comparisons", questions: [
        { prompt: "A student can enter a lab only if they have an ID AND permission. ID=True and permission=False. Can they enter?", options: ["True", "False", "Maybe", "Error"], answer: "False", explanation: "AND is True only when both conditions are True.", hint: "Both requirements must be satisfied." },
        { prompt: "A discount applies if a customer is a member OR has a coupon. Member=False and coupon=True. Does the discount apply?", options: ["True", "False", "Error", "Unknown"], answer: "True", explanation: "OR is True when at least one condition is True.", hint: "Only one of the two conditions needs to be true." },
        { prompt: "What is the value of not True in Python?", options: ["True", "False", "1", "None"], answer: "False", explanation: "not reverses a Boolean value.", hint: "The not operator flips True and False." }
      ]}
    ]
  }
};

export default function ChapterGames({ chapterNumber }: { chapterNumber: 2 | 3 | 4 | 5 }) {
  const pack = packs[chapterNumber];
  const [activeId, setActiveId] = useState<string | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState("");
  const [checked, setChecked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [completed, setCompleted] = useState<string[]>([]);
  const activeGame = pack.games.find((game) => game.id === activeId) ?? null;
  const question = activeGame?.questions[questionIndex] ?? null;
  const totalPoints = useMemo(() => Object.values(scores).reduce((sum, score) => sum + score, 0), [scores]);

  function openGame(id: string) {
    setActiveId(id); setQuestionIndex(0); setSelected(""); setChecked(false); setShowHint(false); setCorrectCount(0);
  }
  function resetGame() {
    setQuestionIndex(0); setSelected(""); setChecked(false); setShowHint(false); setCorrectCount(0);
  }
  function checkAnswer() {
    if (!question || !selected || checked) return;
    setChecked(true);
    if (selected === question.answer) setCorrectCount((value) => value + 1);
  }
  function nextQuestion() {
    if (!activeGame || !question) return;
    if (questionIndex + 1 < activeGame.questions.length) {
      setQuestionIndex((value) => value + 1); setSelected(""); setChecked(false); setShowHint(false);
    } else {
      const finalScore = correctCount * 10 + (selected === question.answer ? 10 : 0);
      setScores((old) => ({ ...old, [activeGame.id]: finalScore }));
      setCompleted((old) => old.includes(activeGame.id) ? old : [...old, activeGame.id]);
      setActiveId(null); setSelected(""); setChecked(false);
    }
  }

  if (!activeGame || !question) return <section className="space-y-5">
    <div className="rounded-2xl bg-gradient-to-r from-indigo-950 via-blue-900 to-cyan-800 p-6 text-white sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[.18em] text-cyan-200">Chapter {chapterNumber} · Game zone</p>
      <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{pack.title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">{pack.intro}</p>
      <div className="mt-5 flex flex-wrap gap-4 text-sm"><span className="inline-flex items-center gap-2"><Trophy size={16}/> {completed.length}/5 games completed</span><span>{totalPoints} points earned</span></div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-cyan-300 transition-all" style={{ width: (completed.length / 5 * 100) + "%" }} /></div>
    </div>
    <div className="grid gap-4 md:grid-cols-2">
      {pack.games.map((game, index) => <button key={game.id} type="button" onClick={() => openGame(game.id)} className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
        <div className="flex items-center justify-between gap-3"><span className="rounded-xl bg-blue-50 p-3 text-blue-800"><Gamepad2 size={22}/></span>{completed.includes(game.id) ? <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700"><CheckCircle2 size={13}/> Completed · {scores[game.id] ?? 0}/30</span> : <span className="text-xs font-semibold text-slate-400">GAME {index + 1}</span>}</div>
        <h3 className="mt-4 text-lg font-bold text-slate-900">{game.title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{game.subtitle}</p><p className="mt-3 text-xs font-semibold text-blue-700">{game.skill}</p>
        <p className="mt-4 text-sm font-semibold text-slate-800 group-hover:text-blue-700">{completed.includes(game.id) ? "Play again" : "Start game"} →</p>
      </button>)}
    </div>
  </section>;

  const isCorrect = selected === question.answer;
  return <section className="space-y-4">
    <button type="button" onClick={() => setActiveId(null)} className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"><ArrowLeft size={16}/> All Chapter {chapterNumber} games</button>
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-blue-700">Chapter {chapterNumber} · Game mission</p><h2 className="mt-1 text-2xl font-bold text-slate-900">{activeGame.title}</h2><p className="mt-2 text-sm text-slate-600">{activeGame.subtitle}</p></div><button type="button" onClick={resetGame} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600"><RotateCcw size={14}/> Restart</button></div>
      <div className="mt-6 flex items-center justify-between text-xs font-semibold text-slate-500"><span>Question {questionIndex + 1} of {activeGame.questions.length}</span><span>{correctCount * 10} points so far</span></div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: ((questionIndex + 1) / activeGame.questions.length * 100) + "%" }}/></div>
      <div className="mt-6 rounded-xl bg-slate-50 p-4 sm:p-5"><h3 className="text-lg font-semibold leading-7 text-slate-900">{question.prompt}</h3></div>
      <div className="mt-4 grid gap-3">{question.options.map((option, index) => <button key={option} type="button" disabled={checked} onClick={() => setSelected(option)} className={"rounded-xl border p-4 text-left text-sm font-medium transition " + (selected === option ? "border-blue-500 bg-blue-50 text-blue-950" : "border-slate-200 text-slate-700 hover:border-blue-300") + (checked && option === question.answer ? " border-green-500 bg-green-50 text-green-950" : "") + (checked && selected === option && !isCorrect ? " border-amber-400 bg-amber-50 text-amber-950" : "")}><span className="mr-3 inline-grid h-7 w-7 place-items-center rounded-full bg-slate-100 text-xs font-bold">{String.fromCharCode(65 + index)}</span>{option}</button>)}</div>
      <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => setShowHint((value) => !value)} disabled={checked} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-40"><Lightbulb size={15}/>{showHint ? "Hide hint" : "Show hint"}</button><button type="button" onClick={checkAnswer} disabled={!selected || checked} className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40">Check answer</button></div>
      {showHint && !checked && <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Hint: {question.hint}</p>}
      {checked && <div role="status" className={"mt-4 rounded-xl border p-4 text-sm " + (isCorrect ? "border-green-200 bg-green-50 text-green-900" : "border-amber-200 bg-amber-50 text-amber-950")}><p className="font-bold">{isCorrect ? "Correct! +10 points" : "Not quite — learn and try the next one."}</p><p className="mt-1 leading-6">{question.explanation}</p><button type="button" onClick={nextQuestion} className="mt-3 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white">{questionIndex + 1 < activeGame.questions.length ? "Next question" : "Finish game"}</button></div>}
    </div>
  </section>;
}
