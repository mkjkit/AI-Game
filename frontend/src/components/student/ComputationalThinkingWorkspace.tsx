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
  { prompt: "Which of these is a logical statement?", options: ["Please close the door.", "7 is greater than 4.", "What is your name?", "Turn left."], answer: 1, explanation: "A statement is a sentence that can be judged true or false. This one is true." },
  { prompt: "Which sentence is a statement?", options: ["Is the sky blue?", "x + 2 = 5", "The Sun is a star.", "Open your notebook."], answer: 2, explanation: "The Sun is a star has a definite truth value. The question and command do not." },
  { prompt: "A logical statement must have:", options: ["A question mark", "A command", "A definite truth value", "A number"], answer: 2, explanation: "A statement must be either true or false in the basic logic used here." },
  { prompt: "Which sentence is a command, not a statement?", options: ["9 is an odd number.", "The Moon orbits Earth.", "Please stand up.", "A week has seven days."], answer: 2, explanation: "Please stand up tells someone to do something. It is not true or false." },
  { prompt: "Is '15 is less than 20' a statement?", options: ["Yes, and it is true.", "Yes, and it is false.", "No, it is a question.", "No, it is a command."], answer: 0, explanation: "It makes a definite claim and that claim is true." },
  { prompt: "Is '10 is an odd number' a statement?", options: ["No, because it is false.", "Yes, and it is false.", "No, because it is short.", "Only if we ask a question."], answer: 1, explanation: "A false sentence can still be a statement because it has a definite truth value." },
  { prompt: "Which one is a question rather than a statement?", options: ["Water freezes at 0°C under standard pressure.", "Are you ready?", "A triangle has three sides.", "5 + 5 = 10."], answer: 1, explanation: "A question asks for information; it does not make a claim that is true or false." },
  { prompt: "Why is 'x + 3 = 8' not yet a statement when x is unknown?", options: ["It contains a plus sign.", "It is always false.", "Its truth depends on the value of x.", "It is a command."], answer: 2, explanation: "Without knowing x, we cannot decide whether the equation is true or false." },
  { prompt: "Which sentence is definitely false but still a statement?", options: ["What is 2 + 2?", "Close the book.", "4 is greater than 9.", "x is a number."], answer: 2, explanation: "The claim has a definite truth value, and that value is false." },
  { prompt: "Which statement is true?", options: ["A square has five sides.", "11 is an even number.", "A week has seven days.", "The Sun is a planet."], answer: 2, explanation: "A week has seven days is a true claim." },
  { prompt: "Which pair contains only statements?", options: ["How are you? / Sit down.", "3 is prime. / 8 is even.", "Open it. / 5 + x = 9.", "What time is it? / Run fast."], answer: 1, explanation: "Both sentences make definite claims that can be true or false." },
  { prompt: "A sentence says: 'All fish can fly.' What is it?", options: ["Not a statement because it is silly.", "A statement that is false.", "A question.", "A command."], answer: 1, explanation: "It makes a definite claim. Being false does not stop it from being a statement." },
  { prompt: "Which is an open sentence?", options: ["2 is less than 5.", "Please listen.", "y − 1 = 6", "The Earth is a planet."], answer: 2, explanation: "The truth of y − 1 = 6 depends on the unknown value of y." },
  { prompt: "What is the best first test for identifying a logical statement?", options: ["Count its words.", "Check whether it makes a definite claim.", "Look for a capital letter.", "Check whether it rhymes."], answer: 1, explanation: "First decide whether the sentence makes a definite claim that could be true or false." },
  { prompt: "Which conclusion is correct? 'Every square has four sides. Shape A is a square.'", options: ["Shape A has three sides.", "Shape A has four sides.", "Shape A is a circle.", "There is not enough information."], answer: 1, explanation: "The two facts allow us to conclude that Shape A has four sides." },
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

function MiniGame({ title, instruction, prompt, options, answer, explanation }: { title: string; instruction: string; prompt: string; options: string[]; answer: number; explanation: string }) {
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <h3 className="font-semibold text-slate-900">{title}</h3>
    <p className="mt-1 text-xs leading-5 text-slate-500">{instruction}</p>
    <p className="mt-4 text-sm font-semibold leading-6 text-slate-800">{prompt}</p>
    <div className="mt-3 space-y-2">{options.map((option, index) => <button key={option} type="button" disabled={checked} onClick={() => setChoice(index)} className={"w-full rounded-lg border px-3 py-2 text-left text-sm " + (choice === index ? "border-indigo-400 bg-indigo-50" : "border-slate-200 bg-white") + (checked && index === answer ? " border-emerald-400 bg-emerald-50" : "")}>{String.fromCharCode(65 + index)}. {option}</button>)}</div>
    {!checked ? <button type="button" disabled={choice === null} onClick={() => setChecked(true)} className="mt-4 rounded-lg bg-indigo-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40">Check</button> : <div className={"mt-3 rounded-lg p-3 text-xs leading-5 " + (choice === answer ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900")}><p className="font-semibold">{choice === answer ? "Correct!" : "Not quite. Try to remember this rule."}</p><p className="mt-1">{explanation}</p><button type="button" onClick={() => { setChoice(null); setChecked(false); }} className="mt-2 font-semibold underline">Play again</button></div>}
  </section>;
}

export default function ComputationalThinkingWorkspace({ selectedChapter = 1 }: { selectedChapter?: number }) {
  const [tab, setTab] = useState<Tab>("learn");
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [practiceResults, setPracticeResults] = useState<boolean[]>([]);
  const [answerSubmitted, setAnswerSubmitted] = useState(false);
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [gameChoice, setGameChoice] = useState<number | null>(null);
  const [challengeChoice, setChallengeChoice] = useState<number | null>(null);

  const score = practiceResults.filter(Boolean).length;
  const resetPractice = () => { setPracticeIndex(0); setSelectedAnswer(null); setPracticeResults([]); setAnswerSubmitted(false); };

  return <div className="space-y-6">
    <div className="rounded-2xl bg-gradient-to-r from-indigo-700 to-blue-700 p-6 text-white sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-100">Beginner level · Classes 6–7</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Computational Thinking</h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-blue-100">Learn to think clearly, recognize patterns and solve problems step by step. Start with logic before moving to algorithms and programming.</p>
      <div className="mt-5 flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-white/15 px-3 py-1.5">Module 1 · Logical Reasoning</span><span className="rounded-full bg-white/15 px-3 py-1.5">Chapter {selectedChapter} of 48 · Draft</span></div>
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
    </div>}

    {tab === "practice" && <div className="mx-auto max-w-3xl">
      {practiceIndex < questions.length ? (() => {
        const question = questions[practiceIndex];
        const isCorrect = selectedAnswer === question.answer;
        return <Panel title="Practice">
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">Question {practiceIndex + 1} of {questions.length}</span>
            <span className="text-xs font-medium text-slate-500">Choose one answer</span>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: String(((practiceIndex + 1) / questions.length) * 100) + "%" }} /></div>
          <h3 className="mt-6 text-lg font-semibold leading-8 text-slate-900">{question.prompt}</h3>
          <fieldset className="mt-5 space-y-3" disabled={answerSubmitted}>
            <legend className="sr-only">Answer options</legend>
            {question.options.map((option, optionIndex) => <label key={option} className={"flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition " + (selectedAnswer === optionIndex ? "border-indigo-500 bg-indigo-50" : "border-slate-200 bg-white hover:border-indigo-300") + (answerSubmitted && optionIndex === question.answer ? " border-emerald-400 bg-emerald-50" : "")}>
              <input type="radio" name={"ct-practice-" + practiceIndex} value={optionIndex} checked={selectedAnswer === optionIndex} onChange={() => setSelectedAnswer(optionIndex)} className="mt-0.5 h-4 w-4 accent-indigo-700" />
              <span>{String.fromCharCode(65 + optionIndex)}. {option}</span>
            </label>)}
          </fieldset>
          {!answerSubmitted ? <button type="button" disabled={selectedAnswer === null} onClick={() => { if (selectedAnswer === null) return; setPracticeResults((old) => [...old.slice(0, practiceIndex), selectedAnswer === question.answer]); setAnswerSubmitted(true); }} className="mt-5 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-40">Submit Answer</button> : <div className="mt-5 space-y-3" aria-live="polite">
            <div className={isCorrect ? "rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800" : "rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800"}>
              <p className="font-semibold">{isCorrect ? "✓ Correct answer!" : "✕ Not quite — review the correct answer."}</p>
              {!isCorrect && <p className="mt-2 text-sm"><strong>Correct answer:</strong> {question.options[question.answer]}</p>}
            </div>
            <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm leading-6 text-indigo-900"><p className="font-semibold">Explanation</p><p className="mt-1">{question.explanation}</p></div>
            <button type="button" onClick={() => { setPracticeIndex((index) => index + 1); setSelectedAnswer(null); setAnswerSubmitted(false); }} className="rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-800">{practiceIndex + 1 < questions.length ? "Next Question" : "Finish Practice"}</button>
          </div>}
        </Panel>;
      })() : <Panel title="Practice Completed!">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-3xl">🏆</div>
          <h3 className="mt-4 text-2xl font-bold text-slate-900">Well done!</h3>
          <p className="mt-2 text-sm text-slate-500">You have completed all the practice questions.</p>
          <p className="mt-6 text-5xl font-bold text-indigo-700">{score}/{questions.length}</p>
          <p className="mt-1 text-sm font-medium text-slate-500">Correct answers</p>
        </div>
        <div className="mt-6 flex justify-center"><button type="button" onClick={resetPractice} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"><RotateCcw size={15}/>Try Again</button></div>
      </Panel>}
    </div>}

    {tab === "games" && <div className="space-y-4">
      <div><h2 className="text-lg font-semibold text-slate-900">Chapter 1 Games</h2><p className="mt-1 text-sm text-slate-600">Play five different mini-games. Each game checks a different part of logical reasoning.</p></div>
      <div className="grid gap-4 md:grid-cols-2">
        <MiniGame title="1. Statement Detective" instruction="Find the sentence that is a logical statement." prompt="Which one can be judged true or false?" options={["Please hurry up.", "Is it raining?", "A hexagon has six sides.", "Come here."]} answer={2} explanation="A hexagon has six sides makes a definite claim." />
        <MiniGame title="2. Truth Value Sort" instruction="Identify whether the given statement is true or false." prompt="'A week has eight days.' is…" options={["True", "False", "A question", "A command"]} answer={1} explanation="It is a statement, and it is false because a week has seven days." />
        <MiniGame title="3. Command Catcher" instruction="Spot the command among the choices." prompt="Which sentence gives an instruction?" options={["6 is an even number.", "Write your name.", "The Earth is round.", "12 is greater than 3."]} answer={1} explanation="'Write your name' tells someone to perform an action." />
        <MiniGame title="4. Open Sentence Escape" instruction="Find the expression whose truth depends on an unknown value." prompt="Which one is an open sentence?" options={["5 + 2 = 7", "z + 1 = 9", "A triangle has 3 sides", "10 is even"]} answer={1} explanation="The truth of z + 1 = 9 depends on the value of z." />
        <MiniGame title="5. Logic Chain Builder" instruction="Use two facts to reach a conclusion." prompt="All cats are mammals. Mimi is a cat. What follows?" options={["Mimi is a bird.", "Mimi is a mammal.", "All mammals are cats.", "Mimi is a fish."]} answer={1} explanation="If every cat is a mammal and Mimi is a cat, Mimi must be a mammal." />
      </div>
    </div>}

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
