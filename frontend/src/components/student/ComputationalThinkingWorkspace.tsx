"use client";

import { useMemo, useState, type ReactNode } from "react";
import { BookOpen, Brain, Gamepad2, Trophy, ClipboardCheck, CheckCircle2, Lightbulb, RotateCcw } from "lucide-react";

type Tab = "learn" | "practice" | "flashcards" | "games" | "challenges" | "assessment";

const tabs: { id: Tab; label: string; icon: typeof BookOpen }[] = [
  { id: "learn", label: "Learn", icon: BookOpen },
  { id: "practice", label: "Practice", icon: Brain },
  { id: "flashcards", label: "Flashcards", icon: BookOpen },
  { id: "games", label: "Games", icon: Gamepad2 },
  { id: "challenges", label: "Challenges", icon: Trophy },
  { id: "assessment", label: "Assessment", icon: ClipboardCheck },
];

const questions = [
  {
    prompt: "Which of these is a logical statement?",
    options: ["Please close the door.", "7 is greater than 4.", "What is your name?", "Turn left."],
    answer: 1,
    explanation: "A logical statement is a sentence that can be judged true or false. ‘7 is greater than 4’ is true.",
  },
  {
    prompt: "Which sentence is a statement?",
    options: ["Is the sky blue?", "x + 2 = 5", "The Sun is a star.", "Open your notebook."],
    answer: 2,
    explanation: "‘The Sun is a star’ has a definite truth value. The question and command do not.",
  },
  {
    prompt: "A statement must have:",
    options: ["A question mark", "A command", "A definite truth value", "A number"],
    answer: 2,
    explanation: "A statement must be either true or false. It cannot be both at the same time in ordinary two-valued logic.",
  },
];

const flashcards = [
  { front: "What is a logical statement?", back: "A sentence that has a definite truth value: true or false." },
  { front: "Is every sentence a logical statement?", back: "No. Questions, commands and open sentences usually do not have a definite truth value." },
  { front: "Can a statement be both true and false at the same time?", back: "In the basic two-valued logic used here, no. A statement is either true or false." },
  { front: "Is ‘10 is an even number’ a statement?", back: "Yes. It is a statement, and its truth value is True." },
  { front: "Is ‘Please sit down’ a statement?", back: "No. It is a command, so it is not true or false." },
];

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"><h3 className="text-lg font-semibold text-slate-900">{title}</h3><div className="mt-4">{children}</div></section>;
}

export default function ComputationalThinkingWorkspace({ selectedChapter = 1 }: { selectedChapter?: number }) {
  const [tab, setTab] = useState<Tab>("learn");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [gameChoice, setGameChoice] = useState<number | null>(null);
  const [challengeChoice, setChallengeChoice] = useState<number | null>(null);

  const score = useMemo(() => questions.reduce((total, question, index) => total + (answers[index] === question.answer ? 1 : 0), 0), [answers]);
  const resetPractice = () => { setAnswers({}); setChecked(false); };

  return <div className="space-y-6">
    <div className="rounded-2xl bg-gradient-to-r from-indigo-700 to-blue-700 p-6 text-white sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-100">Beginner level · Classes 6–7</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Computational Thinking</h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-blue-100">Learn to think clearly, recognize patterns and solve problems step by step. Start with logic before moving to algorithms and programming.</p>
      <div className="mt-5 flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-white/15 px-3 py-1.5">Module 1 · Logical Reasoning</span><span className="rounded-full bg-white/15 px-3 py-1.5">Chapter {selectedChapter} of 48 · Draft</span></div>
    </div>

    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">Module 1</p><h2 className="mt-1 text-lg font-semibold text-slate-900">Logical Reasoning</h2></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Beginner</span></div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg bg-indigo-50 p-3"><p className="text-xs text-indigo-700">Chapter 1 · Current</p><p className="mt-1 text-sm font-semibold text-indigo-950">Understanding Logic and Logical Statements</p></div>
        <div className="rounded-lg border border-slate-100 p-3"><p className="text-xs text-slate-500">Next chapter</p><p className="mt-1 text-sm font-medium text-slate-700">True, False and Conditional Statements</p><p className="mt-1 text-xs text-slate-400">Locked until Chapter 1 is completed</p></div>
      </div>
    </div>

    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => setTab(id)} className={`flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-xl border px-2 py-3 text-center text-xs font-semibold transition ${tab === id ? "border-indigo-200 bg-indigo-50 text-indigo-800 shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}><Icon size={19}/>{label}</button>)}
    </div>

    {tab === "learn" && <div className="space-y-4">
      <Panel title="1. What is logic?">
        <p className="text-sm leading-7 text-slate-700">Logic is a way of thinking carefully so that we can decide whether an idea makes sense. It helps us use facts, rules and clues to reach a conclusion.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4"><p className="text-xs font-bold uppercase text-emerald-800">Example</p><p className="mt-2 text-sm text-emerald-950">All birds have wings. A sparrow is a bird. So, a sparrow has wings.</p></div><div className="rounded-xl border border-amber-200 bg-amber-50 p-4"><p className="text-xs font-bold uppercase text-amber-800">Think about it</p><p className="mt-2 text-sm text-amber-950">Did we guess the answer, or did we use two facts to reach a conclusion?</p></div></div>
      </Panel>
      <Panel title="2. What is a logical statement?">
        <p className="text-sm leading-7 text-slate-700">A logical statement is a sentence that can be judged as either <strong>True</strong> or <strong>False</strong>. It must express something definite.</p>
        <div className="mt-4 space-y-2">
          {[["The Earth moves around the Sun.","Statement · True","true"],["12 is an odd number.","Statement · False","false"],["What time is it?","Not a statement · Question","other"],["Please open the window.","Not a statement · Command","other"],["n + 3 = 8","Not yet a statement · depends on n","other"]].map(([sentence, kind, type]) => <div key={sentence} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 p-3"><p className="text-sm font-medium text-slate-800">{sentence}</p><span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${type === "true" ? "bg-emerald-100 text-emerald-800" : type === "false" ? "bg-rose-100 text-rose-800" : "bg-slate-100 text-slate-600"}`}>{kind}</span></div>)}
        </div>
      </Panel>
      <Panel title="3. How to test a sentence">
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700"><li>Read the sentence carefully.</li><li>Ask: does it make a definite claim?</li><li>Ask: can I decide whether the claim is true or false?</li><li>If yes, it is a logical statement. If it is a question, command or incomplete expression, it is not.</li></ol>
      </Panel>
      <Panel title="4. Remember">
        <div className="flex items-start gap-3"><Lightbulb className="mt-0.5 shrink-0 text-amber-500"/><p className="text-sm leading-7 text-slate-700">A statement can be false and still be a statement. The important point is that it has a definite truth value—not that it is always true.</p></div>
      </Panel>
    </div>}

    {tab === "flashcards" && <div className="space-y-4">
      <Panel title="Flashcards">
        <p className="text-xs text-slate-500">Card {cardIndex + 1} of {flashcards.length} · Select the card to reveal the answer.</p>
        <button type="button" onClick={() => setCardFlipped((value) => !value)} className="mt-3 flex min-h-40 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50 p-6 text-center hover:bg-indigo-100"><span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">{cardFlipped ? "Answer" : "Question"}</span><span className="mt-3 text-lg font-semibold text-indigo-950">{cardFlipped ? flashcards[cardIndex].back : flashcards[cardIndex].front}</span><span className="mt-4 text-xs text-indigo-600">Click to {cardFlipped ? "see question" : "reveal answer"}</span></button>
        <div className="mt-3 flex items-center justify-between"><button type="button" onClick={() => {setCardIndex((cardIndex + flashcards.length - 1) % flashcards.length);setCardFlipped(false);}} className="rounded-lg border px-3 py-2 text-sm text-slate-600">Previous</button><button type="button" onClick={() => {setCardIndex((cardIndex + 1) % flashcards.length);setCardFlipped(false);}} className="rounded-lg bg-indigo-700 px-3 py-2 text-sm font-semibold text-white">Next card</button></div>
      </Panel>
    </div>}\n\n    {tab === "practice" && <div className="space-y-4">
      <Panel title="Practice Questions">
        <p className="text-sm text-slate-600">Choose one answer for each question, then check your result.</p>
        <div className="mt-4 space-y-5">{questions.map((question, index) => <div key={question.prompt}><p className="text-sm font-semibold text-slate-900">{index + 1}. {question.prompt}</p><div className="mt-2 grid gap-2 sm:grid-cols-2">{question.options.map((option, optionIndex) => <button key={option} type="button" onClick={() => {setAnswers((current) => ({...current,[index]:optionIndex}));setChecked(false);}} className={`rounded-lg border px-3 py-2.5 text-left text-sm ${answers[index] === optionIndex ? "border-indigo-300 bg-indigo-50 text-indigo-900" : "border-slate-200 text-slate-700 hover:bg-slate-50"}`}>{String.fromCharCode(65 + optionIndex)}. {option}</button>)}</div>{checked && <p className={`mt-2 text-xs ${answers[index] === question.answer ? "text-emerald-700" : "text-rose-700"}`}>{answers[index] === question.answer ? "Correct. " : "Not quite. "}{question.explanation}</p>}</div>)}</div>
        <div className="mt-5 flex flex-wrap items-center gap-3"><button type="button" onClick={() => setChecked(true)} disabled={Object.keys(answers).length !== questions.length} className="rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40">Check answers</button><button type="button" onClick={resetPractice} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm text-slate-600"><RotateCcw size={14}/>Reset</button>{checked && <span className="text-sm font-semibold text-slate-800">Score: {score}/{questions.length}</span>}</div>
      </Panel>
    </div>}

    {tab === "games" && <Panel title="Game: Statement or Not?">
      <p className="text-sm leading-6 text-slate-600">Decide whether the sentence is a logical statement. A statement must be true or false.</p>
      <div className="mt-4 rounded-xl bg-slate-50 p-5"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Classify this sentence</p><p className="mt-2 text-xl font-bold text-slate-900">"Please bring me a pencil."</p><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => setGameChoice(0)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${gameChoice === 0 ? "bg-indigo-700 text-white" : "border bg-white text-slate-700"}`}>It is a statement</button><button type="button" onClick={() => setGameChoice(1)} className={`rounded-lg px-4 py-2 text-sm font-semibold ${gameChoice === 1 ? "bg-indigo-700 text-white" : "border bg-white text-slate-700"}`}>It is not a statement</button></div>{gameChoice !== null && <p className={`mt-3 text-sm font-medium ${gameChoice === 1 ? "text-emerald-700" : "text-rose-700"}`}>{gameChoice === 1 ? "Correct! It is a command, so it cannot be true or false." : "Try again. A command does not have a truth value."}</p>}</div>
    </Panel>}

    {tab === "challenges" && <Panel title="Challenge 1: The number clue">
      <p className="text-sm leading-6 text-slate-700">I am thinking of a number. It is greater than 10, less than 15, and even. Which number am I thinking of?</p>
      <div className="mt-4 flex flex-wrap gap-2">{[11,12,13,14].map((n) => <button key={n} type="button" onClick={() => setChallengeChoice(n)} className={`rounded-lg border px-5 py-3 text-sm font-bold ${challengeChoice === n ? "border-indigo-300 bg-indigo-50 text-indigo-900" : "bg-white text-slate-700"}`}>{n}</button>)}</div>
      {challengeChoice !== null && <p className={`mt-3 text-sm font-semibold ${challengeChoice === 12 || challengeChoice === 14 ? "text-emerald-700" : "text-rose-700"}`}>{challengeChoice === 12 || challengeChoice === 14 ? "This satisfies all three clues. There are two possible answers: 12 and 14." : "Check each clue: greater than 10, less than 15, and even."}</p>}
      <p className="mt-3 text-xs text-slate-500">Reasoning note: this puzzle intentionally has two valid answers. A good solver checks every condition instead of assuming there is only one answer.</p>
    </Panel>}

    {tab === "assessment" && <Panel title="Chapter 1 readiness checklist">
      <p className="text-sm text-slate-600">Before moving to Chapter 2, make sure you can:</p>
      <ul className="mt-4 space-y-3 text-sm text-slate-700">{["Explain what logic means in everyday problem solving.","Identify a sentence that has a definite truth value.","Distinguish statements from questions and commands.","Explain why a false sentence can still be a statement."].map((item) => <li key={item} className="flex items-start gap-2"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600"/>{item}</li>)}</ul>
      <div className="mt-5 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">Draft assessment: the full timed chapter test and mastery unlock will be added after the first content review. This checklist does not yet unlock Chapter 2.</div>
    </Panel>}
  </div>;
}
