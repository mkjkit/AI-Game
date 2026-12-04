"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Cpu, Pizza, Monitor, Code2, Building2, RotateCcw, Trophy, Wallet } from "lucide-react";

type GameId = "pizza" | "computer" | "detective" | "python" | "city";
const games = [
  { id: "pizza" as const, title: "Pizza Factory Challenge", subtitle: "Divide fairly and understand input, processing, storage and output.", icon: Pizza, skill: "Fractions & computer hardware", color: "orange" },
  { id: "computer" as const, title: "Build Your Computer", subtitle: "Choose components and stay within a real-world budget.", icon: Monitor, skill: "Budget maths & hardware", color: "blue" },
  { id: "detective" as const, title: "Hardware or Software Detective", subtitle: "Classify the tools used in a computer lab.", icon: Cpu, skill: "Hardware & software", color: "violet" },
  { id: "python" as const, title: "Python Launch Mission", subtitle: "Put the steps in order and start the Python interpreter.", icon: Code2, skill: "Python setup & notebooks", color: "green" },
  { id: "city" as const, title: "Smart City Problem Solver", subtitle: "Design a computer solution for everyday services.", icon: Building2, skill: "Computer applications & IPO", color: "cyan" },
];

const items = [
  { name: "Keyboard", type: "Hardware" }, { name: "Python", type: "Software" },
  { name: "RAM", type: "Hardware" }, { name: "Web browser", type: "Software" },
  { name: "Monitor", type: "Hardware" }, { name: "Operating system", type: "Software" },
  { name: "Mouse", type: "Hardware" }, { name: "Photo editor app", type: "Software" },
];

const setupSteps = [
  "Visit the official Python download page.",
  "Choose the installer suitable for your operating system.",
  "Run the installer and complete the installation.",
  "Open a terminal or command prompt.",
  "Type python (or python3) and press Enter.",
];

const componentOptions = [
  { part: "Processor", options: [{ name: "Basic CPU", price: 6500 }, { name: "Mid-range CPU", price: 10500 }, { name: "High-end CPU", price: 18000 }] },
  { part: "Memory (RAM)", options: [{ name: "8 GB RAM", price: 2200 }, { name: "16 GB RAM", price: 4200 }, { name: "32 GB RAM", price: 7800 }] },
  { part: "Storage", options: [{ name: "256 GB SSD", price: 2200 }, { name: "512 GB SSD", price: 3500 }, { name: "1 TB SSD", price: 6200 }] },
  { part: "Monitor", options: [{ name: "Basic monitor", price: 6500 }, { name: "Full HD monitor", price: 9000 }, { name: "Large monitor", price: 12500 }] },
  { part: "Input devices", options: [{ name: "Keyboard + mouse", price: 900 }, { name: "Wireless set", price: 1600 }] },
];

const cityQuestions = [
  { prompt: "A railway station records a passenger's destination and journey date. What is the INPUT?", answer: "Passenger's destination and journey date", options: ["Passenger's destination and journey date", "Available seat list", "Printed ticket"] },
  { prompt: "The booking system checks seat availability and calculates the fare. What is PROCESSING?", answer: "Checking seats and calculating fare", options: ["Passenger enters destination", "Checking seats and calculating fare", "Ticket is printed"] },
  { prompt: "Where can the passenger's booking record be kept for later retrieval?", answer: "Database / storage", options: ["Keyboard", "Database / storage", "Monitor"] },
  { prompt: "What is an example of OUTPUT?", answer: "Ticket confirmation", options: ["Passenger's name", "Ticket confirmation", "CPU calculation"] },
];

export default function ChapterOneGames() {
  const [active, setActive] = useState<GameId | null>(null);
  const [completed, setCompleted] = useState<GameId[]>([]);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [pizzaSlices, setPizzaSlices] = useState(8);
  const [friends, setFriends] = useState(4);
  const [pizzaAnswer, setPizzaAnswer] = useState("");
  const [pizzaChecked, setPizzaChecked] = useState(false);
  const [build, setBuild] = useState<Record<string, number>>({});
  const [hardwareAnswers, setHardwareAnswers] = useState<Record<string, string>>({});
  const [stepOrder, setStepOrder] = useState([2, 0, 4, 1, 3]);
  const [pythonChecked, setPythonChecked] = useState(false);
  const [cityAnswers, setCityAnswers] = useState<Record<number, string>>({});
  const [cityChecked, setCityChecked] = useState(false);

  const totalCost = useMemo(() => componentOptions.reduce((sum, part, index) => sum + (part.options[build[String(index)] ?? 0]?.price ?? 0), 0), [build]);
  const record = (id: GameId, score: number) => {
    setScores((old) => ({ ...old, [id]: score }));
    setCompleted((old) => old.includes(id) ? old : [...old, id]);
  };
  const resetGame = () => {
    setPizzaAnswer(""); setPizzaChecked(false); setBuild({}); setHardwareAnswers({});
    setStepOrder([2, 0, 4, 1, 3]); setPythonChecked(false); setCityAnswers({}); setCityChecked(false);
  };

  if (!active) return <section className="space-y-5">
    <div className="rounded-2xl bg-gradient-to-r from-indigo-950 via-blue-900 to-cyan-800 p-6 text-white sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[.18em] text-cyan-200">Chapter 1 · Game zone</p>
      <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Learn computers by solving real problems</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">Five hands-on missions connect computer concepts to pizza sharing, computer shopping, Python setup and smart-city services.</p>
      <div className="mt-5 flex flex-wrap gap-4 text-sm"><span className="inline-flex items-center gap-2"><Trophy size={16}/> {completed.length}/5 missions completed</span><span>{Object.values(scores).reduce((a,b)=>a+b,0)} points earned</span></div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-cyan-300 transition-all" style={{width: (completed.length/5*100)+"%"}} /></div>
    </div>
    <div className="grid gap-4 md:grid-cols-2">
      {games.map((game, index) => { const Icon = game.icon; return <button key={game.id} onClick={() => { resetGame(); setActive(game.id); }} className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
        <div className="flex items-start justify-between gap-3"><span className="rounded-xl bg-slate-100 p-3 text-slate-800"><Icon size={24}/></span>{completed.includes(game.id) ? <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700"><CheckCircle2 size={13}/> Completed</span> : <span className="text-xs font-semibold text-slate-400">GAME {String(index + 1).padStart(2, "0")}</span>}</div>
        <h3 className="mt-4 text-lg font-bold text-slate-900">{game.title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{game.subtitle}</p><p className="mt-3 text-xs font-semibold text-blue-700">{game.skill}</p>
        <p className="mt-4 text-sm font-semibold text-slate-800 group-hover:text-blue-700">{completed.includes(game.id) ? "Play again" : "Start mission"} →</p>
      </button>; })}
    </div>
  </section>;

  const current = games.find((game) => game.id === active)!;
  const finish = (score: number) => record(active, score);
  return <section className="space-y-4">
    <button onClick={() => setActive(null)} className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"><ArrowLeft size={16}/> All Chapter 1 games</button>
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-blue-700">Chapter 1 mission</p><h2 className="mt-1 text-2xl font-bold text-slate-900">{current.title}</h2><p className="mt-2 text-sm text-slate-600">{current.subtitle}</p></div><button onClick={resetGame} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600"><RotateCcw size={14}/> Reset</button></div>
      {active === "pizza" && <div className="mt-6 space-y-5">
        <div className="rounded-xl bg-orange-50 p-4 text-sm leading-6 text-orange-950">A pizza machine receives one whole pizza and a number of slices. It stores the pizza, cuts it using its processor and sends the slices to the output tray. Your job is to share the slices equally.</div>
        <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold text-slate-700">Number of slices: {pizzaSlices}<input type="range" min="4" max="16" step="2" value={pizzaSlices} onChange={e=>{setPizzaSlices(Number(e.target.value));setPizzaChecked(false);setPizzaAnswer("");}} className="mt-3 w-full accent-orange-600"/></label><label className="text-sm font-semibold text-slate-700">Friends sharing: {friends}<input type="range" min="2" max="8" value={friends} onChange={e=>{setFriends(Number(e.target.value));setPizzaChecked(false);setPizzaAnswer("");}} className="mt-3 w-full accent-orange-600"/></label></div>
        <div className="rounded-xl border border-orange-200 p-4"><p className="font-semibold text-slate-900">{pizzaSlices} slices ÷ {friends} friends = ? slices each</p><div className="mt-3 flex flex-wrap gap-2">{Array.from({length:Math.min(pizzaSlices,16)},(_,i)=><span key={i} className="grid h-9 w-9 place-items-center rounded-full border border-orange-300 bg-orange-100 text-sm">🍕</span>)}</div><input type="number" min="0" value={pizzaAnswer} onChange={e=>{setPizzaAnswer(e.target.value);setPizzaChecked(false);}} placeholder="Slices per friend" className="mt-4 w-full max-w-xs rounded-lg border border-slate-300 px-3 py-2"/></div>
        <button onClick={()=>setPizzaChecked(true)} disabled={!pizzaAnswer} className="rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40">Check my answer</button>
        {pizzaChecked && <Feedback correct={pizzaSlices % friends === 0 && Number(pizzaAnswer) === pizzaSlices/friends} explanation={pizzaSlices % friends === 0 ? `Correct calculation: ${pizzaSlices} ÷ ${friends} = ${pizzaSlices/friends} slices per friend.` : `These slices cannot be divided into whole equal portions. Try a number of friends that divides ${pizzaSlices} exactly.`}/>}
        <ConceptMap parts={[["Input","Whole pizza + number of slices"],["Storage","Pizza waiting in the machine"],["Processor","Cutting mechanism"],["Output","Equal pizza slices"]]}/>
        {pizzaChecked && pizzaSlices % friends === 0 && Number(pizzaAnswer) === pizzaSlices/friends && <Finish onClick={()=>finish(20)}/>}
      </div>}
      {active === "computer" && <div className="mt-6 space-y-4">
        <div className="rounded-xl bg-blue-50 p-4 text-sm leading-6 text-blue-950">A school has given you a budget of <strong>₹45,000</strong> to build a computer for learning Python, browsing and school assignments. Choose one option in every category.</div>
        {componentOptions.map((part,index)=><div key={part.part} className="rounded-xl border border-slate-200 p-4"><h3 className="font-semibold text-slate-900">{part.part}</h3><div className="mt-3 flex flex-wrap gap-2">{part.options.map((option,optionIndex)=><button key={option.name} onClick={()=>setBuild(old=>({...old,[String(index)]:optionIndex}))} className={`rounded-lg border px-3 py-2 text-left text-sm ${(build[String(index)]??0)===optionIndex?"border-blue-600 bg-blue-50 text-blue-900":"border-slate-200 text-slate-600 hover:border-blue-300"}`}><span className="block font-semibold">{option.name}</span><span className="text-xs">₹{option.price.toLocaleString("en-IN")}</span></button>)}</div></div>)}
        <div className="rounded-xl bg-slate-950 p-4 text-white"><p className="text-xs text-slate-300">CURRENT BUILD COST</p><p className="mt-1 text-2xl font-bold">₹{totalCost.toLocaleString("en-IN")}</p><p className="mt-1 text-sm text-slate-300">Budget remaining: ₹{(45000-totalCost).toLocaleString("en-IN")}</p></div>
        <button onClick={()=>finish(totalCost<=45000?20:0)} className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white">Check my computer build</button>
        {scores.computer!==undefined && <Feedback correct={totalCost<=45000} explanation={totalCost<=45000?"Great! Your selected computer fits the school budget.":"Your build exceeds the ₹45,000 budget. Change one or more components and try again."}/>}
        <p className="text-xs text-slate-500">Learning point: CPU processes instructions, RAM holds working data temporarily, storage keeps files, and monitor displays output.</p>
      </div>}
      {active === "detective" && <div className="mt-6 space-y-4"><p className="text-sm text-slate-600">You are the computer-lab detective. For each item, decide whether it is a physical component (hardware) or a program (software).</p>
        {items.map(item=><div key={item.name} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"><span className="font-semibold text-slate-800">{item.name}</span><div className="flex gap-2">{["Hardware","Software"].map(type=><button key={type} onClick={()=>setHardwareAnswers(old=>({...old,[item.name]:type}))} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${hardwareAnswers[item.name]===type?"border-violet-600 bg-violet-50 text-violet-900":"border-slate-200 text-slate-600"}`}>{type}</button>)}</div></div>)}
        <button onClick={()=>finish(items.filter(item=>hardwareAnswers[item.name]===item.type).length*2.5)} disabled={Object.keys(hardwareAnswers).length!==items.length} className="rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40">Check classifications</button>
        {scores.detective!==undefined && <Feedback correct={scores.detective===20} explanation={`You classified ${scores.detective/2.5} out of 8 items correctly. Hardware is physical; software is a set of instructions or programs.`}/>}
      </div>}
      {active === "python" && <div className="mt-6 space-y-4"><div className="rounded-xl bg-green-50 p-4 text-sm leading-6 text-green-950">Your mission: arrange the steps in a sensible order to open Python on your computer. Use the arrows to move each step.</div>
        <ol className="space-y-2">{stepOrder.map((step,index)=><li key={step} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-green-100 text-sm font-bold text-green-800">{index+1}</span><span className="flex-1 text-sm text-slate-800">{setupSteps[step]}</span><div className="flex gap-1"><button aria-label="Move step up" disabled={index===0} onClick={()=>setStepOrder(old=>{const next=[...old];[next[index-1],next[index]]=[next[index],next[index-1]];return next;})} className="rounded border px-2 py-1 disabled:opacity-30">↑</button><button aria-label="Move step down" disabled={index===stepOrder.length-1} onClick={()=>setStepOrder(old=>{const next=[...old];[next[index+1],next[index]]=[next[index],next[index+1]];return next;})} className="rounded border px-2 py-1 disabled:opacity-30">↓</button></div></li>)}</ol>
        <button onClick={()=>setPythonChecked(true)} className="rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white">Check sequence</button>
        {pythonChecked && <Feedback correct={stepOrder.every((value,index)=>value===index)} explanation={stepOrder.every((value,index)=>value===index)?"Excellent! You have arranged the Python setup and launch steps correctly.":"Not quite. Download and install Python before opening the terminal and launching the interpreter."}/>}
        {pythonChecked && stepOrder.every((value,index)=>value===index) && <Finish onClick={()=>finish(20)}/>}
        <p className="text-xs text-slate-500">Python can also be used in notebook environments such as Jupyter or Google Colab, as discussed in the chapter.</p>
      </div>}
      {active === "city" && <div className="mt-6 space-y-4"><div className="rounded-xl bg-cyan-50 p-4 text-sm leading-6 text-cyan-950">A railway station wants to make ticket booking faster. Match each stage of the computer's work to the correct example.</div>
        {cityQuestions.map((question,index)=><div key={index} className="rounded-xl border border-slate-200 p-4"><p className="font-semibold text-slate-900">{index+1}. {question.prompt}</p><div className="mt-3 grid gap-2">{question.options.map(option=><button key={option} onClick={()=>setCityAnswers(old=>({...old,[index]:option}))} className={`rounded-lg border px-3 py-2 text-left text-sm ${cityAnswers[index]===option?"border-cyan-600 bg-cyan-50 text-cyan-950":"border-slate-200 text-slate-600 hover:border-cyan-300"}`}>{option}</button>)}</div></div>)}
        <button onClick={()=>setCityChecked(true)} disabled={Object.keys(cityAnswers).length!==cityQuestions.length} className="rounded-lg bg-cyan-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40">Check city solution</button>
        {cityChecked && <Feedback correct={cityQuestions.every((question,index)=>cityAnswers[index]===question.answer)} explanation={`You matched ${cityQuestions.filter((question,index)=>cityAnswers[index]===question.answer).length} of 4 stages. A computer receives input, processes it, stores data when needed and provides output.`}/>}
        {cityChecked && cityQuestions.every((question,index)=>cityAnswers[index]===question.answer) && <Finish onClick={()=>finish(20)}/>}
      </div>}
    </div>
  </section>;
}

function Feedback({correct,explanation}:{correct:boolean;explanation:string}) {
  return <div role="status" className={`rounded-xl border p-4 text-sm ${correct?"border-green-200 bg-green-50 text-green-900":"border-amber-200 bg-amber-50 text-amber-950"}`}><p className="font-bold">{correct?"Well done!":"Keep trying!"}</p><p className="mt-1 leading-6">{explanation}</p></div>;
}
function Finish({onClick}:{onClick:()=>void}) {
  return <button onClick={onClick} className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white"><Trophy size={16}/> Complete mission · Earn 20 points</button>;
}
function ConceptMap({parts}:{parts:[string,string][]}) {
  return <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{parts.map(([label,value])=><div key={label} className="rounded-xl bg-slate-50 p-3"><p className="text-xs font-bold uppercase text-slate-500">{label}</p><p className="mt-1 text-sm text-slate-800">{value}</p></div>)}</div>;
}
