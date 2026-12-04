"use client";

import { useState, type ReactNode } from "react";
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

function ChapterOneWorkspace({ selectedChapter = 1 }: { selectedChapter?: number }) {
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

type LearningQuestion = { prompt: string; options: string[]; answer: number; explanation: string };
type ChapterPack = { title: string; module: string; intro: string; lessons: { title: string; body: string; example: string }[]; questions: LearningQuestion[]; cards: { front: string; back: string }[]; games: { title: string; instruction: string; prompt: string; options: string[]; answer: number; explanation: string }[]; challenge: string; challengeAnswer: string };

const chapterPacks: Record<number, ChapterPack> = {
  2: {
    title: "True, False and Conditional Statements", module: "Logical Reasoning",
    intro: "Learn to decide whether claims are true or false, and understand how an IF–THEN rule connects a condition to a result.",
    lessons: [
      { title: "Truth values", body: "A statement has one of two truth values in this chapter: True (T) or False (F). Whether a sentence sounds believable does not decide its truth; check the facts.", example: "‘18 is divisible by 3’ is True. ‘18 is a prime number’ is False." },
      { title: "Conditional statements", body: "A conditional statement has the form IF condition, THEN result. The part after IF is the condition; the part after THEN is the result. The rule tells us what follows when the condition is met.", example: "If a number is a multiple of 4, then it is even. 12 is a multiple of 4, so the rule gives the result that 12 is even." },
      { title: "Check the rule carefully", body: "Do not reverse an IF–THEN rule automatically. ‘If a shape is a square, it has four sides’ does not mean every four-sided shape is a square.", example: "A rectangle has four sides but need not be a square." }
    ],
    questions: [
      {prompt:"What is the truth value of ‘21 is divisible by 7’?",options:["True","False","Both true and false","Cannot be a statement"],answer:0,explanation:"21 ÷ 7 = 3, so the statement is true."},
      {prompt:"What is the truth value of ‘13 is an even number’?",options:["True","False","A condition","A question"],answer:1,explanation:"13 is odd, so the statement is false."},
      {prompt:"Which is a conditional statement?",options:["The sky is blue.","If it rains, then the ground may get wet.","What is rain?","Close the door."],answer:1,explanation:"It connects a condition using IF with a result using THEN."},
      {prompt:"In ‘If a number ends in 0, then it is divisible by 10’, what is the condition?",options:["It is divisible by 10","A number ends in 0","The number is odd","The number is prime"],answer:1,explanation:"The condition is the part introduced by IF."},
      {prompt:"In ‘If a figure is a triangle, then it has three sides’, what is the result?",options:["The figure is a triangle","It has three sides","It has four sides","It is a circle"],answer:1,explanation:"The result is the part introduced by THEN."},
      {prompt:"A conditional rule says: If the signal is red, then cars stop. The signal is red. What follows from the rule?",options:["Cars stop","Cars speed up","The signal turns green","Nothing can follow"],answer:0,explanation:"The condition is met, so apply the stated result."},
      {prompt:"Which statement is false?",options:["A week has 7 days.","A square has 4 sides.","A triangle has 4 sides.","10 is greater than 3."],answer:2,explanation:"A triangle has three sides, not four."},
      {prompt:"If today is Monday, then tomorrow is Tuesday. Today is Monday. What is tomorrow?",options:["Sunday","Tuesday","Friday","Monday"],answer:1,explanation:"The condition is true, so the result follows."},
      {prompt:"Which is the condition in ‘If you study, then you practise’?",options:["You practise","You study","You pass an exam","You sleep"],answer:1,explanation:"The IF part is ‘you study’."},
      {prompt:"A rule says: If a number is greater than 10, then it is not 5. The number is 14. Which conclusion follows?",options:["It is 5","It is not 5","It is less than 10","It is odd"],answer:1,explanation:"14 meets the condition, so the stated result follows."},
      {prompt:"Which sentence is a conditional rule?",options:["If a number is even, its last digit is 0, 2, 4, 6 or 8.","8 is even.","Is 8 even?","Write an even number."],answer:0,explanation:"It uses an IF condition and a THEN result."},
      {prompt:"A four-sided figure is given. Can we conclude it is a square from the rule ‘If it is a square, it has four sides’?",options:["Yes, always","No, not from this rule alone","It must be a triangle","It has no sides"],answer:1,explanation:"The rule gives a property of squares; other shapes can also have four sides."},
      {prompt:"What is the truth value of ‘0 is greater than 9’?",options:["True","False","Conditional","Unknown"],answer:1,explanation:"Zero is less than nine, so the claim is false."},
      {prompt:"If a number is a multiple of 5, its last digit is 0 or 5. Which number meets the condition?",options:["42","63","75","88"],answer:2,explanation:"75 is a multiple of 5 and ends in 5."},
      {prompt:"A rule says if the key fits, the lock opens. The key does not fit. What does this rule tell us?",options:["The lock must open","The lock must break","It does not tell us whether the lock opens for another reason","The key is the lock"],answer:2,explanation:"The rule only describes what happens when the key fits; it does not state the reverse."}
    ],
    cards:[{front:"What are the two truth values?",back:"True (T) and False (F)."},{"front":"What is a conditional statement?",back:"An IF–THEN statement that connects a condition with a result."},{"front":"What is the condition?",back:"The part after IF."},{"front":"What is the result?",back:"The part after THEN."},{"front":"Can we reverse every IF–THEN rule?",back:"No. The reverse may not be true; check it separately."}],
    games:[
      {title:"1. Truth Value Sprint",instruction:"Classify a mathematical fact.",prompt:"‘32 is divisible by 8’ is…",options:["True","False","A question","A command"],answer:0,explanation:"32 ÷ 8 = 4, so it is true."},
      {title:"2. Find the IF",instruction:"Locate the condition in the rule.",prompt:"If a number is odd, then it is not divisible by 2. What is the condition?",options:["It is not divisible by 2","A number is odd","It is divisible by 2","It is even"],answer:1,explanation:"The condition is the IF part: a number is odd."},
      {title:"3. Find the THEN",instruction:"Locate the result in the rule.",prompt:"If a shape is a pentagon, then it has five sides. What is the result?",options:["It is a pentagon","It has five sides","It has three sides","It is a circle"],answer:1,explanation:"The result is the THEN part."},
      {title:"4. Rule Runner",instruction:"Apply a conditional rule to a case.",prompt:"If a number is a multiple of 10, it ends in 0. Number: 60. What follows?",options:["It ends in 0","It ends in 5","It is odd","It is prime"],answer:0,explanation:"60 is a multiple of 10, so the rule applies."},
      {title:"5. Don't Reverse It",instruction:"Avoid making an unsupported reverse conclusion.",prompt:"All squares have four sides. A shape has four sides. Must it be a square?",options:["Yes","No","It must be a circle","It must be a triangle"],answer:1,explanation:"A rectangle or other quadrilateral also has four sides."}
    ],
    challenge:"A school rule says: If a student borrows a library book, the student must return it. Riya borrowed a book. What must she do? Explain which part of the rule you used.",
    challengeAnswer:"Riya must return the book. Borrowing the book satisfies the IF condition, so the THEN result applies."
  },
  3: {
    title:"Logical Operators: AND, OR, NOT",module:"Logical Reasoning",
    intro:"Combine or change simple statements using AND, OR and NOT. Use truth tables to check each result systematically.",
    lessons:[
      {title:"AND means both",body:"A combined statement using AND is true only when both parts are true. If either part is false, the whole AND statement is false.",example:"‘8 is even AND 8 is greater than 5’ is True AND True, so the result is True."},
      {title:"OR means at least one",body:"In this course, OR is inclusive: it is true when at least one part is true, including when both parts are true. It is false only when both parts are false.",example:"‘10 is odd OR 10 is greater than 5’ is False OR True, so the result is True."},
      {title:"NOT reverses truth",body:"NOT changes True to False and False to True. It reverses the truth value of one statement.",example:"If ‘6 is odd’ is False, then ‘NOT (6 is odd)’ is True."}
    ],
    questions:[
      {prompt:"When is A AND B true?",options:["Only when both A and B are true","When at least one is true","Only when both are false","Whenever A is false"],answer:0,explanation:"AND requires both parts to be true."},
      {prompt:"When is A OR B false?",options:["When both are true","When A alone is true","When both are false","When B alone is true"],answer:2,explanation:"Inclusive OR is false only if both parts are false."},
      {prompt:"What does NOT do to a true statement?",options:["Keeps it true","Changes it to false","Makes it a question","Deletes it"],answer:1,explanation:"NOT reverses the truth value."},
      {prompt:"A is True and B is False. What is A AND B?",options:["True","False","Both","Unknown"],answer:1,explanation:"AND is false when either part is false."},
      {prompt:"A is True and B is False. What is A OR B?",options:["True","False","Unknown","Neither"],answer:0,explanation:"At least one part is true, so OR is true."},
      {prompt:"A is False. What is NOT A?",options:["False","True","A AND B","Unknown"],answer:1,explanation:"NOT changes False to True."},
      {prompt:"‘12 is even AND 12 is greater than 10’ is…",options:["True","False","A question","Impossible to decide"],answer:0,explanation:"Both parts are true."},
      {prompt:"‘9 is even OR 9 is less than 5’ is…",options:["True","False","Both","A command"],answer:1,explanation:"Both parts are false, so OR is false."},
      {prompt:"‘NOT (15 is a multiple of 5)’ is…",options:["True","False","A conditional","Unknown"],answer:1,explanation:"15 is a multiple of 5 is true; NOT makes it false."},
      {prompt:"A is False and B is False. What is A AND B?",options:["True","False","Unknown","Not allowed"],answer:1,explanation:"AND is false unless both inputs are true."},
      {prompt:"A is True and B is True. What is A OR B?",options:["True","False","Unknown","Neither"],answer:0,explanation:"OR is true when at least one part is true."},
      {prompt:"Which phrase best matches OR?",options:["Both must happen","At least one must happen","Neither can happen","Reverse the result"],answer:1,explanation:"Inclusive OR needs at least one true part."},
      {prompt:"Which phrase best matches AND?",options:["At least one","Both conditions","Opposite truth","A question"],answer:1,explanation:"AND combines two requirements; both must be true."},
      {prompt:"If P is False, which statement is true?",options:["NOT P is False","NOT P is True","P AND P is True","P OR P is True"],answer:1,explanation:"NOT reverses False to True."},
      {prompt:"P is True, Q is False. Evaluate (P AND Q) OR P.",options:["True","False","Unknown","Cannot use OR"],answer:0,explanation:"P AND Q is False; False OR True is True."}
    ],
    cards:[{front:"When is AND true?",back:"Only when both statements are true."},{front:"When is inclusive OR true?",back:"When at least one statement is true."},{front:"When is OR false?",back:"Only when both statements are false."},{front:"What does NOT do?",back:"It reverses True and False."},{front:"What is a truth table?",back:"A table listing input truth values and the result of a logical operation."}],
    games:[
      {title:"1. AND Gate",instruction:"Both conditions must pass.",prompt:"A=True, B=True. A AND B = ?",options:["True","False","Unknown","Not a statement"],answer:0,explanation:"Both inputs are true."},
      {title:"2. OR Rescue",instruction:"At least one condition must pass.",prompt:"A=False, B=True. A OR B = ?",options:["False","True","Unknown","Both"],answer:1,explanation:"One input is true, so OR is true."},
      {title:"3. NOT Switch",instruction:"Flip the truth value.",prompt:"P=False. What is NOT P?",options:["False","True","P","Unknown"],answer:1,explanation:"NOT flips False to True."},
      {title:"4. Truth Table Detective",instruction:"Evaluate a pair of truth values.",prompt:"A=True, B=False. A AND B = ?",options:["True","False","Both","Neither"],answer:1,explanation:"AND needs both inputs to be true."},
      {title:"5. Logic Circuit",instruction:"Evaluate the expression in order.",prompt:"P=False, Q=True. Evaluate (NOT P) AND Q.",options:["True","False","Unknown","Cannot evaluate"],answer:0,explanation:"NOT P is True; True AND True is True."}
    ],
    challenge:"Let P mean ‘18 is even’ and Q mean ‘18 is less than 10’. Find the truth value of (P AND Q) OR (NOT Q). Show each step.",
    challengeAnswer:"P=True and Q=False. P AND Q=False. NOT Q=True. False OR True=True."
  },
  4: {
    title:"Logical Puzzles and Deductive Reasoning",module:"Logical Reasoning",
    intro:"Use clues, facts and rules to eliminate impossible choices and reach conclusions that must follow.",
    lessons:[
      {title:"Deduction uses given facts",body:"Deductive reasoning starts with facts or rules and applies them carefully. A valid conclusion must follow from the information given.",example:"All roses are flowers. This plant is a rose. Therefore, this plant is a flower."},
      {title:"Use every clue",body:"In a logic puzzle, list each clue, compare it with the possible choices and cross out choices that break a clue. Do not guess before checking all conditions.",example:"If A is taller than B and B is taller than C, then A is taller than C."},
      {title:"Separate fact from assumption",body:"A conclusion is safe only when the clues support it. Do not add details that the puzzle never tells you.",example:"If Ravi is older than Meera, we know Ravi is older than Meera; we do not know either person's exact age."}
    ],
    questions:[
      {prompt:"All cats are mammals. Luna is a cat. What must be true?",options:["Luna is a mammal","Luna is a bird","All mammals are cats","Luna is a fish"],answer:0,explanation:"The rule applies to Luna because she is a cat."},
      {prompt:"A is taller than B. B is taller than C. Who is tallest?",options:["A","B","C","Cannot tell"],answer:0,explanation:"A is taller than B, and B is taller than C; therefore A is tallest."},
      {prompt:"If every red box is heavy and Box X is red, what follows?",options:["Box X is heavy","Box X is light","All heavy boxes are red","Box X is blue"],answer:0,explanation:"Box X meets the red-box condition."},
      {prompt:"Mina sits left of Raj. Raj sits left of Sam. Who sits in the middle?",options:["Mina","Raj","Sam","Cannot tell"],answer:1,explanation:"The order is Mina, Raj, Sam."},
      {prompt:"Only one of these numbers is even: 3, 5, 8, 9. Which one?",options:["3","5","8","9"],answer:2,explanation:"8 is the only even number in the list."},
      {prompt:"All birds in a park are in a tree or on the ground. A bird is not in a tree. Where must it be?",options:["On the ground","In the sky only","Under water","Cannot be a bird"],answer:0,explanation:"The two given locations leave the ground as the remaining option."},
      {prompt:"If today is not Tuesday and not Wednesday, which day is possible?",options:["Tuesday","Wednesday","Monday","Both Tuesday and Wednesday"],answer:2,explanation:"Monday satisfies both exclusions."},
      {prompt:"Three friends finish a race. A finishes before B; B finishes before C. Who finishes last?",options:["A","B","C","Cannot tell"],answer:2,explanation:"The order is A, then B, then C."},
      {prompt:"All pencils are stationery. This object is a pencil. What is it?",options:["Stationery","Food","Furniture","A vehicle"],answer:0,explanation:"The general rule applies to this pencil."},
      {prompt:"A code is either 4 or 7. It is not 4. What is the code?",options:["4","7","47","Cannot tell"],answer:1,explanation:"With only two choices, eliminating 4 leaves 7."},
      {prompt:"Nita is older than Omar. Omar is older than Pia. Who is youngest?",options:["Nita","Omar","Pia","Cannot tell"],answer:2,explanation:"The order from oldest to youngest is Nita, Omar, Pia."},
      {prompt:"Every student in Team A wears a badge. Dev is in Team A. What follows?",options:["Dev wears a badge","Dev is the captain","Everyone with a badge is in Team A","Dev has two badges"],answer:0,explanation:"Dev belongs to Team A, so the team rule applies."},
      {prompt:"A box contains only red and blue balls. You pick a ball that is not red. What colour is it?",options:["Red","Blue","Green","Cannot tell"],answer:1,explanation:"The only alternatives are red and blue; not red means blue."},
      {prompt:"Four books are stacked. Maths is above Science; Science is above Art. Which book is lowest among these three?",options:["Maths","Science","Art","Cannot tell"],answer:2,explanation:"Maths is above Science, which is above Art."},
      {prompt:"A clue says the secret number is greater than 20 and less than 25, and is odd. Which number fits?",options:["20","22","23","24"],answer:2,explanation:"23 is greater than 20, less than 25 and odd."}
    ],
    cards:[{front:"What is deductive reasoning?",back:"Using given facts and rules to reach a conclusion that must follow."},{front:"What should you do with puzzle clues?",back:"List them, test each option and eliminate choices that break a clue."},{front:"What is an assumption?",back:"An extra idea not stated or proved by the clues."},{front:"What is elimination?",back:"Removing choices that cannot satisfy the given conditions."},{front:"When is a conclusion valid?",back:"When it follows logically from the facts and rules provided."}],
    games:[
      {title:"1. Who Is Taller?",instruction:"Arrange people using comparisons.",prompt:"A is taller than B; B is taller than C. Who is shortest?",options:["A","B","C","All equal"],answer:2,explanation:"C is shorter than B, who is shorter than A."},
      {title:"2. Clue Eliminator",instruction:"Use the only remaining possibility.",prompt:"The prize is in Box 1, 2 or 3. It is not in 1 or 2. Where is it?",options:["Box 1","Box 2","Box 3","No box"],answer:2,explanation:"Eliminating 1 and 2 leaves Box 3."},
      {title:"3. Seat the Friends",instruction:"Follow left-to-right clues.",prompt:"A sits left of B; B sits left of C. Who is in the middle?",options:["A","B","C","Cannot tell"],answer:1,explanation:"The order is A, B, C."},
      {title:"4. Rule Detective",instruction:"Apply a general rule to one case.",prompt:"All squares have four sides. Shape Z is a square. How many sides does Z have?",options:["3","4","5","6"],answer:1,explanation:"The square rule applies to Shape Z."},
      {title:"5. Fact or Guess?",instruction:"Choose only what the clues prove.",prompt:"Asha has more marbles than Ben. What do we know for sure?",options:["Asha has exactly 10","Ben has zero","Asha has more than Ben","Asha has red marbles"],answer:2,explanation:"Only the comparison is given; exact counts and colours are assumptions."}
    ],
    challenge:"Three houses are in a row: red, blue and green. The blue house is between the red and green houses. The red house is not on the right. Find the order from left to right.",
    challengeAnswer:"Red – Blue – Green. Blue must be between the other two, and red cannot be on the right."
  },
  5: {
    title:"Number Patterns and Sequences",module:"Pattern Recognition",
    intro:"Discover how numbers change from one term to the next. Look for repeated operations, differences and rules before predicting missing terms.",
    lessons:[
      {title:"What is a sequence?",body:"A sequence is an ordered list of numbers. Each number is called a term. A pattern rule explains how to move from one term to the next.",example:"2, 4, 6, 8, … adds 2 each time."},
      {title:"Look at the differences",body:"Subtract each term from the next. If the difference stays the same, the sequence has a constant-addition or constant-subtraction rule.",example:"5, 9, 13, 17 has a difference of +4 each time."},
      {title:"Other useful rules",body:"Some sequences multiply, divide, alternate between two rules or use a familiar number pattern such as square numbers. Check more than one pair before deciding.",example:"3, 6, 12, 24 multiplies by 2 each time. 1, 4, 9, 16 are square numbers."}
    ],
    questions:[
      {prompt:"What comes next: 2, 4, 6, 8, …?",options:["9","10","11","12"],answer:1,explanation:"Add 2 each time; 8 + 2 = 10."},
      {prompt:"What comes next: 5, 10, 15, 20, …?",options:["22","24","25","30"],answer:2,explanation:"The sequence adds 5 each time."},
      {prompt:"Find the next term: 3, 6, 12, 24, …",options:["27","36","48","30"],answer:2,explanation:"Each term is doubled; 24 × 2 = 48."},
      {prompt:"What is the rule for 9, 13, 17, 21, …?",options:["Add 2","Add 4","Multiply by 2","Subtract 4"],answer:1,explanation:"Each term increases by 4."},
      {prompt:"Which number is missing: 1, 4, 9, __, 25?",options:["12","15","16","20"],answer:2,explanation:"These are square numbers: 1², 2², 3², 4², 5²."},
      {prompt:"What comes next: 30, 27, 24, 21, …?",options:["20","19","18","17"],answer:2,explanation:"Subtract 3 each time; 21 − 3 = 18."},
      {prompt:"What comes next: 1, 2, 4, 8, 16, …?",options:["18","24","30","32"],answer:3,explanation:"Multiply by 2 each time."},
      {prompt:"Find the missing term: 4, 7, 10, __, 16.",options:["11","12","13","14"],answer:2,explanation:"Add 3 each time, so the missing term is 13."},
      {prompt:"What comes next: 100, 90, 80, 70, …?",options:["65","60","55","50"],answer:1,explanation:"Subtract 10 each time."},
      {prompt:"Which sequence increases by 6 each time?",options:["2, 8, 14, 20","2, 6, 12, 20","1, 7, 15, 25","3, 9, 16, 24"],answer:0,explanation:"The differences are +6, +6 and +6."},
      {prompt:"What comes next: 1, 3, 6, 10, 15, …?",options:["18","20","21","25"],answer:2,explanation:"The differences are +2, +3, +4, +5; next add 6."},
      {prompt:"Which rule fits 2, 6, 18, 54, …?",options:["Add 4","Multiply by 3","Add 6","Multiply by 2"],answer:1,explanation:"Each term is multiplied by 3."},
      {prompt:"What is the missing number: 50, 45, __, 35, 30?",options:["42","40","38","37"],answer:1,explanation:"Subtract 5 each time; the missing term is 40."},
      {prompt:"A pattern starts at 7 and adds 4 each time. What is the fourth term?",options:["15","17","19","21"],answer:2,explanation:"Terms are 7, 11, 15, 19."},
      {prompt:"Which statement about the sequence 2, 5, 8, 11 is correct?",options:["It subtracts 3 each time","It adds 3 each time","It doubles each time","It adds 2 each time"],answer:1,explanation:"The difference between consecutive terms is always +3."}
    ],
    cards:[{front:"What is a sequence?",back:"An ordered list of terms arranged according to a rule."},{front:"What is a term?",back:"One number or item in a sequence."},{front:"How do you find a constant difference?",back:"Subtract each term from the term immediately before or after it and compare."},{front:"What is a doubling pattern?",back:"Each term is multiplied by 2 to get the next term."},{front:"What should you check before predicting?",back:"Test the rule across several consecutive terms, not just one pair."}],
    games:[
      {title:"1. Next Number Dash",instruction:"Continue an addition pattern.",prompt:"4, 8, 12, 16, __",options:["18","20","22","24"],answer:1,explanation:"Add 4 each time; the next term is 20."},
      {title:"2. Difference Detective",instruction:"Find the constant difference.",prompt:"11, 16, 21, 26. What is added each time?",options:["3","4","5","6"],answer:2,explanation:"Each consecutive difference is 5."},
      {title:"3. Double Trouble",instruction:"Spot the multiplication rule.",prompt:"3, 6, 12, 24, __",options:["30","36","42","48"],answer:3,explanation:"Multiply by 2; 24 × 2 = 48."},
      {title:"4. Square Number Match",instruction:"Recognize square numbers.",prompt:"Which number completes 1, 4, 9, 16, __?",options:["20","24","25","36"],answer:2,explanation:"The next square is 5² = 25."},
      {title:"5. Rule Repair",instruction:"Find the term that breaks the stated rule.",prompt:"Rule: add 3. Which list follows it?",options:["2, 5, 8, 11","2, 5, 9, 11","3, 6, 10, 12","1, 4, 6, 10"],answer:0,explanation:"Only the first list increases by exactly 3 at every step."}
    ],
    challenge:"A sequence begins 2, 5, 10, 17, 26. Find the next two terms and explain the pattern.",
    challengeAnswer:"The differences are +3, +5, +7, +9; continue with +11 and +13. The next terms are 37 and 50."
  },

  6: {
    title:"Decomposition and Abstraction",module:"Problem Solving Skills",
    intro:"Learn two powerful ways to make difficult problems easier: split a large task into smaller parts, and focus only on the information needed to solve it.",
    lessons:[
      {title:"What is decomposition?",body:"Decomposition means breaking a large or complicated problem into smaller parts. Each smaller part is easier to understand, plan and solve. After solving the parts, combine the results to complete the original task.",example:"To organize a school sports day, split the work into choosing events, making teams, arranging equipment, preparing the timetable and recording results."},
      {title:"What is abstraction?",body:"Abstraction means focusing on the important details and ignoring details that are not needed for the current problem. The useful details depend on what you are trying to solve.",example:"For a route map, you need roads, turns and important places. You usually do not need to show every tree, shop sign or colour of each building."},
      {title:"Use both methods together",body:"First decompose a problem into smaller tasks. Then use abstraction inside each task to identify the information that matters. Solve each part, check the results and combine them.",example:"For a class attendance system, separate the work into student list, daily attendance, absence report and summary. For the absence report, focus on student names and attendance status, not their favourite subjects."}
    ],
    questions:[
      {prompt:"What does decomposition mean in problem solving?",options:["Breaking a large problem into smaller parts","Making a problem more confusing","Ignoring every detail","Guessing the final answer"],answer:0,explanation:"Decomposition divides a large problem into smaller, easier tasks."},
      {prompt:"Which task is an example of decomposition?",options:["Planning a school trip by splitting it into transport, permission, food and schedule","Choosing a random bus","Ignoring the trip plan","Writing every detail in one long sentence"],answer:0,explanation:"The trip is divided into separate tasks that can be planned individually."},
      {prompt:"What is abstraction?",options:["Focusing on important details and ignoring unnecessary ones","Breaking a task into dates only","Copying all available information","Solving without understanding"],answer:0,explanation:"Abstraction keeps the information relevant to the problem."},
      {prompt:"You are drawing a simple map to show the way to school. Which details are most useful?",options:["Roads, turns and landmarks","The colour of every house","The names of every person nearby","The number of windows in each building"],answer:0,explanation:"A route map needs roads, turns and landmarks; other details are not needed."},
      {prompt:"A student wants to calculate the total marks in three subjects. Which information is necessary?",options:["Marks in the three subjects","The student's shoe size","The classroom wall colour","The student's favourite game"],answer:0,explanation:"Only the three subject marks are needed to calculate the total."},
      {prompt:"Which is the best first step when a project feels too large?",options:["Identify the smaller tasks it contains","Try to do everything at once","Stop planning","Remove all instructions"],answer:0,explanation:"Listing smaller tasks makes the project easier to understand and manage."},
      {prompt:"A recipe app is being designed. Which part is a useful subtask?",options:["Display the ingredients","Predict the weather","Measure the user's height","Count nearby buildings"],answer:0,explanation:"Displaying ingredients is one clear part of the recipe app."},
      {prompt:"For a library book-return system, which detail is most relevant to checking whether a book is overdue?",options:["Due date and return date","Cover colour","Reader's favourite sport","Shelf decoration"],answer:0,explanation:"The due date and return date determine whether the book is overdue."},
      {prompt:"After solving smaller parts of a decomposed problem, what should you do?",options:["Combine the results and check the whole solution","Forget the original problem","Delete the results","Start a different problem"],answer:0,explanation:"The smaller solutions must be combined and checked against the original goal."},
      {prompt:"A school wants to count how many students are present. Which information can be ignored for this task?",options:["Students' favourite colours","Student attendance status","The class list","The date of attendance"],answer:0,explanation:"Favourite colours do not help count attendance."},
      {prompt:"Which statement best describes the relationship between decomposition and abstraction?",options:["Decomposition splits a problem; abstraction selects relevant details","They both mean guessing","Abstraction combines all tasks; decomposition hides details","They are unrelated to problem solving"],answer:0,explanation:"They work together: split the problem, then focus on useful information in each part."},
      {prompt:"A team is building a weather app. Which is a sensible decomposition?",options:["Separate tasks for temperature, rainfall, location and display","Choose the app icon only","Write all code in one step","Ignore the user's location"],answer:0,explanation:"The app can be divided into smaller features that can be designed and tested separately."},
      {prompt:"You need to sort exam results from highest to lowest. Which information is essential?",options:["Each student's score","Each student's favourite food","The colour of the exam paper","The length of each student's name"],answer:0,explanation:"Scores are the information needed for sorting by marks."},
      {prompt:"Why is abstraction useful?",options:["It reduces unnecessary complexity","It always removes the answer","It makes every problem larger","It avoids checking work"],answer:0,explanation:"Abstraction helps us concentrate on what matters and makes a problem easier to handle."},
      {prompt:"A school event plan has tasks for venue, invitations, sound and seating. What does this list show?",options:["Decomposition of the event-planning problem","An example of random guessing","A completed attendance report","Abstraction that removes every useful detail"],answer:0,explanation:"The overall event is divided into smaller responsibilities."}
    ],
    cards:[
      {front:"What is decomposition?",back:"Breaking a large problem into smaller, manageable parts."},
      {front:"What is abstraction?",back:"Focusing on the details needed for a task and ignoring irrelevant details."},
      {front:"Why decompose a problem?",back:"Smaller tasks are easier to understand, plan, solve and test."},
      {front:"Give an example of abstraction.",back:"A route map shows roads and landmarks but leaves out details that do not help navigation."},
      {front:"How do decomposition and abstraction work together?",back:"Split the problem into parts, focus on relevant details in each part, solve them and combine the results."}
    ],
    games:[
      {title:"1. Break It Down",instruction:"Choose the list that divides a large task into smaller tasks.",prompt:"You are organizing a class picnic. Which plan shows decomposition?",options:["Plan transport, permission, food and activities separately","Think only about the picnic name","Do everything without a plan","Ignore the number of students"],answer:0,explanation:"The picnic is split into smaller tasks that can be managed separately."},
      {title:"2. Detail Detective",instruction:"Find the information that matters for the goal.",prompt:"You are calculating the cost of 4 notebooks. Which detail do you need?",options:["Price of one notebook","Notebook cover colour","Shop music","The buyer's height"],answer:0,explanation:"The unit price is needed to calculate the total cost."},
      {title:"3. App Builder Puzzle",instruction:"Choose a sensible set of smaller components.",prompt:"A school timetable app is being planned. Which breakdown is most useful?",options:["Classes, subjects, time slots and teacher assignments","App colour, phone brand and weather","Only the login screen","One task called 'make everything'"],answer:0,explanation:"These are distinct components of a timetable that can be planned and developed."},
      {title:"4. Keep or Ignore?",instruction:"Select the detail relevant to the stated task.",prompt:"A system must find the oldest student in a group. Which detail should it use?",options:["Students' ages","Students' favourite songs","Students' shoe colours","Students' lunch choices"],answer:0,explanation:"Age is the relevant information for identifying the oldest student."},
      {title:"5. Put the Steps Together",instruction:"Think about what happens after smaller tasks are solved.",prompt:"A team has completed the separate parts of a science-fair project. What should it do next?",options:["Combine the parts and test the complete project","Throw away all the parts","Forget the project goal","Repeat only the first task"],answer:0,explanation:"The parts must work together as one complete solution, so the team should combine and test them."}
    ],
    challenge:"Design a simple plan for a school library system. Break it into at least four smaller tasks. For each task, name the information that is important and one detail that can be ignored.",
    challengeAnswer:"Example: (1) Add books — keep title, author and book ID; ignore cover colour. (2) Register students — keep student ID and name; ignore favourite sport. (3) Issue books — keep book ID, student ID and issue date; ignore book cover design. (4) Return books — keep return date and due date; ignore the student's favourite subject. Combine the tasks and test that a book can be added, issued and returned."
  },,

  7: {
    title: "Missing Numbers and Pattern Completion", module: "Pattern Recognition",
    intro: "Find the rule in a number sequence, use it consistently and work out the missing term.",
    lessons: [
      {title:"Look at the differences",body:"Subtract each term from the next term. If the differences are equal, the sequence may follow an addition or subtraction rule.",example:"5, 9, 13, 17 increases by 4 each time. The next term is 21."},
      {title:"Look for multiplication and division",body:"If differences are not equal, check whether each term is multiplied or divided by the same number.",example:"3, 6, 12, 24 doubles each time, so the next term is 48."},
      {title:"Find a missing middle term",body:"Use the terms before and after the blank. Apply the same rule from left to right and check that it also works on the other side.",example:"4, 8, __, 16, 20 follows +4, so the missing term is 12."}
    ],
    questions: [
      {prompt:"What number comes next: 6, 10, 14, 18, __?",options:["20","21","22","24"],answer:2,explanation:"Add 4 each time. 18 + 4 = 22."},
      {prompt:"Find the missing number: 3, 6, __, 12, 15.",options:["7","8","9","10"],answer:2,explanation:"The sequence increases by 3: 3, 6, 9, 12, 15."},
      {prompt:"What comes next: 2, 4, 8, 16, __?",options:["18","24","30","32"],answer:3,explanation:"Each term is multiplied by 2. 16 × 2 = 32."},
      {prompt:"Find the missing term: 20, 17, 14, __, 8.",options:["9","10","11","12"],answer:2,explanation:"Subtract 3 each time. 14 − 3 = 11."},
      {prompt:"Which number completes the pattern: 1, 4, 9, __, 25?",options:["12","14","16","18"],answer:2,explanation:"These are square numbers: 1², 2², 3², 4², 5². The missing term is 16."},
      {prompt:"A sequence follows +5. What is the missing number: 7, 12, __, 22?",options:["15","16","17","18"],answer:2,explanation:"12 + 5 = 17, and 17 + 5 = 22."},
      {prompt:"What comes next: 81, 27, 9, 3, __?",options:["0","1","2","6"],answer:1,explanation:"Divide by 3 each time. 3 ÷ 3 = 1."},
      {prompt:"Find the missing number: 5, 10, 20, __, 80.",options:["25","30","40","60"],answer:2,explanation:"Multiply by 2. The missing term is 40."},
      {prompt:"Which number breaks the +2 pattern: 4, 6, 8, 11, 12?",options:["6","8","11","12"],answer:2,explanation:"The correct sequence would be 4, 6, 8, 10, 12. The number 11 breaks the rule."},
      {prompt:"The sequence is 2, 5, 8, 11. What is the 5th term?",options:["12","13","14","15"],answer:2,explanation:"Add 3 each time. The fifth term is 11 + 3 = 14."}
    ],
    cards: [
      {front:"How can you test for an addition pattern?",back:"Find the difference between consecutive terms and check whether it stays the same."},
      {front:"What is a multiplication pattern?",back:"A sequence in which each term is found by multiplying the previous term by a fixed number."},
      {front:"How do you find a missing middle term?",back:"Identify the rule from the known terms, fill the blank and verify the rule on both sides."},
      {front:"What is a square-number sequence?",back:"A sequence such as 1, 4, 9, 16, 25, made by multiplying each whole number by itself."},
      {front:"Why should you check every step?",back:"A rule must explain the whole sequence, not just one pair of numbers."}
    ],
    games: [
      {title:"1. Difference Detective",instruction:"Find the constant increase.",prompt:"9, 13, 17, 21, __",options:["23","24","25","26"],answer:2,explanation:"The difference is +4, so the next number is 25."},
      {title:"2. Missing Middle",instruction:"Complete the sequence.",prompt:"12, 16, __, 24, 28",options:["18","19","20","22"],answer:2,explanation:"Add 4 each time; the missing number is 20."},
      {title:"3. Double Dash",instruction:"Spot the multiplication rule.",prompt:"5, 10, 20, 40, __",options:["45","60","70","80"],answer:3,explanation:"Each term doubles. 40 × 2 = 80."},
      {title:"4. Square Finder",instruction:"Recognize square numbers.",prompt:"1, 4, 9, 16, __",options:["20","24","25","30"],answer:2,explanation:"The next square is 5 × 5 = 25."},
      {title:"5. Pattern Repair",instruction:"Find the term that breaks the rule.",prompt:"Rule: subtract 2. Which list follows it?",options:["14, 12, 10, 8","14, 12, 9, 8","14, 11, 10, 8","14, 12, 10, 9"],answer:0,explanation:"Only the first list decreases by exactly 2 each time."}
    ],
    challenge:"A number pattern begins 4, 7, 12, 19, 28. Find the next two terms and explain the rule.",
    challengeAnswer:"The differences are +3, +5, +7, +9. Continue with +11 and +13. The next terms are 39 and 52."
  },
  8: {
    title: "Complex Patterns and Rule Discovery", module: "Pattern Recognition",
    intro: "Explore patterns with changing differences, alternating rules and more than one operation.",
    lessons: [
      {title:"Patterns with growing differences",body:"Some sequences do not add the same amount each time. Compare the differences themselves to discover a second pattern.",example:"2, 5, 9, 14, 20 has differences +3, +4, +5, +6. The next difference is +7, giving 27."},
      {title:"Alternating patterns",body:"A sequence may use two rules in turn. Separate the terms in odd and even positions to see whether each group has its own pattern.",example:"2, 10, 4, 20, 6, 30 alternates between even numbers increasing by 2 and their multiples of 5."},
      {title:"Combine and verify rules",body:"A more difficult pattern may combine operations or repeat a short cycle. State the rule clearly and test it against every term.",example:"1, 3, 6, 10, 15 adds 2, then 3, then 4, then 5."}
    ],
    questions: [
      {prompt:"What comes next: 1, 3, 6, 10, 15, __?",options:["18","20","21","22"],answer:2,explanation:"The differences are +2, +3, +4, +5. Next add 6 to get 21."},
      {prompt:"Find the next term: 2, 5, 9, 14, 20, __.",options:["25","26","27","28"],answer:2,explanation:"The differences increase by 1: +3, +4, +5, +6, then +7."},
      {prompt:"What comes next: 3, 6, 4, 8, 5, 10, __?",options:["6","11","12","15"],answer:0,explanation:"The sequence alternates two groups: 3, 4, 5, 6 and 6, 8, 10."},
      {prompt:"Which number completes 1, 2, 4, 7, 11, __?",options:["14","15","16","17"],answer:2,explanation:"Add 1, then 2, then 3, then 4; next add 5 to get 16."},
      {prompt:"What comes next: 100, 90, 75, 55, __?",options:["40","35","30","25"],answer:2,explanation:"Subtract 10, 15, 20; next subtract 25 to get 30."},
      {prompt:"Find the next term: 2, 6, 12, 20, 30, __.",options:["36","40","42","44"],answer:2,explanation:"The differences are +4, +6, +8, +10; next add 12."},
      {prompt:"Which rule describes 5, 8, 14, 23, 35?",options:["Add 3 each time","Add 3, then 6, then 9, then 12","Multiply by 2","Subtract 3 each time"],answer:1,explanation:"The differences are 3, 6, 9 and 12."},
      {prompt:"What comes next: 1, 10, 2, 20, 3, 30, __?",options:["4","13","40","60"],answer:0,explanation:"Odd-position terms are 1, 2, 3, 4; even-position terms are 10, 20, 30."},
      {prompt:"A pattern repeats red, blue, green, red, blue, green. What is the 8th colour?",options:["Red","Blue","Green","Yellow"],answer:1,explanation:"The cycle has three positions. Position 8 matches position 2: blue."},
      {prompt:"What is the next number: 1, 4, 10, 19, 31, __?",options:["40","44","46","48"],answer:2,explanation:"The differences are +3, +6, +9, +12; next add 15 to get 46."}
    ],
    cards: [
      {front:"What is a growing-difference pattern?",back:"A sequence where the amount added or subtracted changes according to another rule."},
      {front:"How do you test an alternating pattern?",back:"Separate odd-position and even-position terms and inspect each group."},
      {front:"What is a repeating cycle?",back:"A short sequence of items or values that repeats in the same order."},
      {front:"Why compare consecutive differences?",back:"The differences may reveal a simpler pattern that is hidden in the original terms."},
      {front:"How do you verify a discovered rule?",back:"Apply it to every term and check that it predicts the next term consistently."}
    ],
    games: [
      {title:"1. Growing Steps",instruction:"Find the changing difference.",prompt:"3, 5, 8, 12, 17, __",options:["21","22","23","24"],answer:2,explanation:"Add 2, 3, 4, 5, then 6. The next term is 23."},
      {title:"2. Alternating Tracks",instruction:"Follow the odd-position terms.",prompt:"4, 20, 6, 30, 8, 40, __",options:["9","10","12","50"],answer:1,explanation:"Odd-position terms are 4, 6, 8, 10."},
      {title:"3. Cycle Spotter",instruction:"Find the repeating position.",prompt:"A, B, C, D, A, B, C, __",options:["A","B","C","D"],answer:3,explanation:"The four-item cycle repeats; the next item is D."},
      {title:"4. Difference Ladder",instruction:"The differences increase by 2.",prompt:"2, 4, 8, 14, 22, __",options:["28","30","32","34"],answer:2,explanation:"The differences are +2, +4, +6, +8; next add 10 to get 32."},
      {title:"5. Rule Investigator",instruction:"Choose the rule that fits every term.",prompt:"4, 9, 16, 25, __",options:["Consecutive odd numbers","Squares of 2, 3, 4, 5, 6","Add 5 each time","Multiply by 2"],answer:1,explanation:"These are 2², 3², 4², 5²; the next is 6² = 36."}
    ],
    challenge:"Create a sequence with at least six terms that uses two alternating rules. Write the rule for each position and calculate the 9th term.",
    challengeAnswer:"One example is 2, 10, 4, 20, 6, 30, 8, 40, 10. Odd positions increase by 2; even positions are ten times the position-pair number. The 9th term is 10."
  },
  9: {
    title: "Shape, Symbol and Visual Patterns", module: "Visual Reasoning",
    intro: "Recognize repeating shapes, rotations, reflections and changes in visual arrangements.",
    lessons: [
      {title:"Repeating shape sequences",body:"A visual pattern may repeat a fixed group of shapes. Identify the smallest repeating group, then use its order to find the missing or next shape.",example:"Circle, square, triangle, circle, square, triangle repeats every three shapes."},
      {title:"Rotation and reflection",body:"A shape can turn or flip while keeping its basic form. Track the direction and amount of each turn, or identify the mirror line for a reflection.",example:"An arrow pointing up that turns 90° clockwise points right."},
      {title:"Growing visual arrangements",body:"Some patterns add one object or one row at each step. Count the objects in each figure and compare the totals to discover the growth rule.",example:"Figures with 1, 3, 5 and 7 dots add two dots each time."}
    ],
    questions: [
      {prompt:"A pattern repeats circle, square, triangle. What is the 8th shape?",options:["Circle","Square","Triangle","Rectangle"],answer:1,explanation:"The three-shape cycle repeats. Position 8 matches position 2: square."},
      {prompt:"An arrow points up and turns 90° clockwise. Where does it point?",options:["Left","Right","Down","Up"],answer:1,explanation:"A quarter-turn clockwise from up points right."},
      {prompt:"Which transformation makes a mirror image?",options:["Translation","Reflection","Rotation","Enlargement"],answer:1,explanation:"Reflection flips a figure across a line to create its mirror image."},
      {prompt:"A dot pattern has 2, 4, 6, 8 dots. How many dots are in the next figure?",options:["9","10","11","12"],answer:1,explanation:"The number of dots increases by 2 each time."},
      {prompt:"A shape turns 180°. How many quarter-turns is that?",options:["One","Two","Three","Four"],answer:1,explanation:"Each quarter-turn is 90°, so 180° is two quarter-turns."},
      {prompt:"Which shape has exactly one line of symmetry?",options:["A general scalene triangle","A non-square rectangle","An isosceles triangle","A general parallelogram"],answer:2,explanation:"An isosceles triangle has one line of symmetry through its top vertex and base midpoint."},
      {prompt:"A sequence is ▲, ●, ●, ▲, ●, ●, __. What comes next?",options:["Square","Circle","Triangle","Star"],answer:2,explanation:"The repeating group is triangle, circle, circle."},
      {prompt:"A figure moves three places to the right without turning or flipping. What transformation is used?",options:["Reflection","Rotation","Translation","Enlargement"],answer:2,explanation:"A translation slides a figure without changing its orientation or size."},
      {prompt:"A pattern has 1 square in Figure 1, 4 in Figure 2 and 9 in Figure 3. How many squares are in Figure 4 if the rule continues?",options:["12","14","16","18"],answer:2,explanation:"The counts are square numbers 1², 2², 3²; Figure 4 has 4² = 16."},
      {prompt:"A symbol points right, then down, then left, then up. What direction comes next?",options:["Right","Down","Left","Up"],answer:0,explanation:"The symbol turns 90° clockwise each time, so it points right again."}
    ],
    cards: [
      {front:"What is a repeating visual pattern?",back:"A sequence of shapes or symbols in which a fixed group repeats in the same order."},
      {front:"What does a 90° clockwise rotation do to an upward arrow?",back:"It turns the arrow to point right."},
      {front:"What is reflection?",back:"A flip across a line that creates a mirror image."},
      {front:"What is translation?",back:"A slide that moves a figure without turning, flipping or changing its size."},
      {front:"How can you find a growing visual rule?",back:"Count the objects in each figure and compare how the totals change."}
    ],
    games: [
      {title:"1. Shape Cycle",instruction:"Continue the repeating group.",prompt:"Square, circle, star, square, circle, __",options:["Square","Circle","Star","Triangle"],answer:2,explanation:"The three-shape group repeats; the next shape is star."},
      {title:"2. Turn Tracker",instruction:"Rotate the arrow clockwise by a quarter-turn.",prompt:"An arrow points left. After a 90° clockwise turn, it points…",options:["Up","Down","Left","Right"],answer:0,explanation:"Left turned 90° clockwise points up."},
      {title:"3. Mirror Match",instruction:"Identify the mirror transformation.",prompt:"A letter-like shape is flipped across a vertical mirror line. What happened?",options:["Rotation","Reflection","Translation","Scaling"],answer:1,explanation:"A flip across a mirror line is a reflection."},
      {title:"4. Dot Builder",instruction:"Continue the growing count.",prompt:"3, 6, 9, 12 dots. How many next?",options:["13","14","15","16"],answer:2,explanation:"Add 3 each time; the next figure has 15 dots."},
      {title:"5. Direction Loop",instruction:"Follow the repeated turns.",prompt:"Up, right, down, left, up, __",options:["Up","Right","Down","Left"],answer:1,explanation:"The direction rotates clockwise through four positions; right comes next."}
    ],
    challenge:"Draw or describe five figures in a sequence. Make the pattern change by both rotation and an increasing number of dots. Explain the two rules.",
    challengeAnswer:"Example: start with an upward arrow and 1 dot; rotate the arrow 90° clockwise each figure and add 2 dots each time. The dot counts are 1, 3, 5, 7, 9 and the arrow directions repeat up, right, down, left, up."
  },
  10: {
    title: "Mixed Pattern Challenges and Problem Solving", module: "Pattern Recognition",
    intro: "Combine number, shape and symbol patterns, explain your reasoning and check that a rule fits all the clues.",
    lessons: [
      {title:"Choose the right way to inspect a pattern",body:"Start by checking simple changes: differences, multiplication, repetition, position and shape transformations. Do not assume every sequence uses the same kind of rule.",example:"For 2, 4, 8, 16 inspect multiplication; for circle, square, circle, square inspect repetition."},
      {title:"Use more than one clue",body:"A challenge may combine two sequences or conditions. Write each clue separately, solve each part and then combine the results.",example:"If the number doubles and the symbol alternates A, B, A, B, then track the number and symbol as separate patterns."},
      {title:"Explain and verify your answer",body:"A good solution names the rule, shows how it applies and checks the result against every given term. If more than one rule is possible, state the assumption you are using.",example:"For 1, 4, 9, 16, the square-number rule explains all four terms and predicts 25 next."}
    ],
    questions: [
      {prompt:"What comes next: 3, 6, 11, 18, 27, __?",options:["36","37","38","39"],answer:2,explanation:"The differences are +3, +5, +7, +9; next add 11 to get 38."},
      {prompt:"A pattern alternates ▲, ●, ▲, ●. What is the 9th symbol?",options:["Triangle","Circle","Square","Star"],answer:0,explanation:"Odd positions are triangles; position 9 is odd."},
      {prompt:"Find the missing number: 2, 6, 12, __, 30.",options:["16","18","20","24"],answer:2,explanation:"The sequence follows n × (n + 1): 1×2, 2×3, 3×4, 4×5, 5×6. The missing number is 20."},
      {prompt:"A pointer turns 90° clockwise each step. It starts up. Where does it point after 3 turns?",options:["Up","Right","Down","Left"],answer:3,explanation:"The directions are up, right, down, left after three clockwise quarter-turns."},
      {prompt:"Which rule fits 4, 7, 13, 22, 34?",options:["Add 3, 6, 9, 12","Add 3 each time","Multiply by 2","Subtract 3, 6, 9, 12"],answer:0,explanation:"The differences are +3, +6, +9, +12."},
      {prompt:"A repeating group has 4 symbols. Which position has the same symbol as position 2?",options:["Position 4","Position 5","Position 6","Position 7"],answer:2,explanation:"Positions 2, 6, 10, and so on occupy the same place in a four-item cycle."},
      {prompt:"The number of dots is 2, 5, 8, 11. Which figure has 20 dots?",options:["Figure 5","Figure 6","Figure 7","Figure 8"],answer:2,explanation:"The nth count is 2 + 3(n−1). Figure 7 has 2 + 18 = 20 dots."},
      {prompt:"Which is the best way to check a proposed sequence rule?",options:["Check only the first two terms","Apply it to every given term","Choose the most complicated rule","Ignore terms that do not fit"],answer:1,explanation:"A valid rule should explain all the terms supplied in the question."},
      {prompt:"A sequence is 1, 4, 9, 16, __ and the symbols alternate X, Y, X, Y, __. What is the next pair?",options:["25 and X","20 and X","25 and Y","24 and Y"],answer:0,explanation:"The next square is 25 and the alternating symbol returns to X."},
      {prompt:"A pattern has 5, 10, 20, 40 objects in successive stages. What is the next count?",options:["45","50","60","80"],answer:3,explanation:"The count doubles at each stage, so 40 × 2 = 80."}
    ],
    cards: [
      {front:"What should you inspect first in an unfamiliar number pattern?",back:"Check differences, multiplication or division, and whether the differences themselves form a pattern."},
      {front:"How do you solve a pattern with two simultaneous rules?",back:"Track each part separately, then combine the predicted values at the required position."},
      {front:"Why should a pattern answer include an explanation?",back:"The explanation shows the rule and makes it possible to verify that the answer follows from the clues."},
      {front:"What if two different rules seem possible?",back:"Use the simplest rule that fits all the terms, and state any assumption needed."},
      {front:"What is a reliable final check?",back:"Apply the rule to every given term and confirm that it predicts the next term consistently."}
    ],
    games: [
      {title:"1. Mixed Number Sprint",instruction:"Find the changing differences.",prompt:"2, 4, 7, 11, 16, __",options:["20","21","22","23"],answer:2,explanation:"Add 2, 3, 4, 5, then 6; the next term is 22."},
      {title:"2. Symbol Position",instruction:"Use the repeating three-symbol cycle.",prompt:"A, B, C, A, B, C, A, __",options:["A","B","C","D"],answer:1,explanation:"The cycle repeats A, B, C, so the next symbol is B."},
      {title:"3. Two Clues",instruction:"Solve the number and letter patterns separately.",prompt:"2A, 4B, 8A, 16B, __",options:["18A","24B","32A","32B"],answer:2,explanation:"Numbers double; letters alternate A, B. The next pair is 32A."},
      {title:"4. Rule Check",instruction:"Choose the sequence that follows the stated rule.",prompt:"Rule: add consecutive odd numbers starting at 1. Which list fits?",options:["2, 4, 8, 14","2, 3, 5, 8","2, 3, 6, 11","1, 2, 4, 7"],answer:2,explanation:"Starting at 2, add 1, then 3, then 5: 2, 3, 6, 11."},
      {title:"5. Explain the Pattern",instruction:"Select the rule that fits every term.",prompt:"1, 8, 27, 64, __",options:["Square numbers","Cube numbers","Add 7 each time","Double each time"],answer:1,explanation:"These are 1³, 2³, 3³, 4³; the next is 5³ = 125."}
    ],
    challenge:"Create a two-part pattern using a number sequence and a repeating symbol sequence. Give at least six combined terms, explain both rules and predict the 10th term.",
    challengeAnswer:"Example: 2A, 4B, 6C, 8A, 10B, 12C, 14A, 16B, 18C, 20A. Numbers increase by 2; symbols repeat A, B, C. The 10th term is 20A."
  },
};

function ChapterPackWorkspace({ chapter }: { chapter: number }) {
  const pack = chapterPacks[chapter];
  const [tab,setTab] = useState<Tab>("learn");
  const [index,setIndex] = useState(0);
  const [choice,setChoice] = useState<number|null>(null);
  const [submitted,setSubmitted] = useState(false);
  const [results,setResults] = useState<boolean[]>([]);
  const [cardIndex,setCardIndex] = useState(0);
  const [flipped,setFlipped] = useState(false);
  const score=results.filter(Boolean).length;
  const current=pack.questions[index];
  const reset=()=>{setIndex(0);setChoice(null);setSubmitted(false);setResults([]);};
  return <div className="space-y-6">
    <div className="rounded-2xl bg-gradient-to-r from-indigo-700 to-blue-700 p-6 text-white sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-100">Beginner · Classes 6–7 · {pack.module}</p>
      <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{pack.title}</h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-blue-100">{pack.intro}</p>
      <p className="mt-4 text-xs text-blue-100">Chapter {chapter} of 48 · Beginner level</p>
    </div>
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">{tabs.map(({id,label,icon:Icon})=><button key={id} type="button" onClick={()=>setTab(id)} className={"flex min-h-[72px] flex-col items-center justify-center gap-2 rounded-xl border px-2 py-3 text-xs font-semibold "+(tab===id?"border-indigo-200 bg-indigo-50 text-indigo-800":"border-slate-200 bg-white text-slate-600 hover:bg-slate-50")}><Icon size={18}/>{label}</button>)}</div>
    {tab==="learn"&&<div className="space-y-4">{pack.lessons.map((lesson,i)=><Panel key={lesson.title} title={(i+1)+". "+lesson.title}><p className="text-sm leading-7 text-slate-700">{lesson.body}</p><div className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50 p-4"><p className="text-xs font-bold uppercase text-indigo-700">Worked example</p><p className="mt-2 text-sm leading-6 text-indigo-950">{lesson.example}</p></div></Panel>)}</div>}
    {tab==="practice"&&<div className="mx-auto max-w-3xl">{index<pack.questions.length?<Panel title="Practice"><div className="flex items-center justify-between"><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">Question {index+1} of {pack.questions.length}</span><span className="text-xs text-slate-500">Choose one answer</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-indigo-600" style={{width:((index+1)/pack.questions.length*100)+"%"}}/></div><h3 className="mt-6 text-lg font-semibold text-slate-900">{current.prompt}</h3><fieldset className="mt-5 space-y-3" disabled={submitted}><legend className="sr-only">Answer options</legend>{current.options.map((option,i)=><label key={option} className={"flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm "+(choice===i?"border-indigo-500 bg-indigo-50":"border-slate-200 bg-white")+(submitted&&i===current.answer?" border-emerald-400 bg-emerald-50":"")}><input type="radio" name={"chapter-"+chapter+"-question-"+index} checked={choice===i} onChange={()=>setChoice(i)} className="mt-0.5 accent-indigo-700"/><span>{String.fromCharCode(65+i)}. {option}</span></label>)}</fieldset>{!submitted?<button type="button" disabled={choice===null} onClick={()=>{if(choice===null)return;setResults(old=>[...old.slice(0,index),choice===current.answer]);setSubmitted(true)}} className="mt-5 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40">Submit Answer</button>:<div className="mt-5 space-y-3"><div className={"rounded-xl p-4 text-sm "+(choice===current.answer?"bg-emerald-50 text-emerald-800":"bg-amber-50 text-amber-900")}><p className="font-semibold">{choice===current.answer?"Correct!":"Not quite. Review the correct answer."}</p>{choice!==current.answer&&<p className="mt-1">Correct answer: {current.options[current.answer]}</p>}</div><p className="rounded-xl bg-indigo-50 p-4 text-sm leading-6 text-indigo-900"><strong>Explanation:</strong> {current.explanation}</p><button type="button" onClick={()=>{setIndex(i=>i+1);setChoice(null);setSubmitted(false)}} className="rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white">{index+1<pack.questions.length?"Next Question":"Finish Practice"}</button></div>}</Panel>:<Panel title="Practice Completed!"><div className="text-center"><p className="text-4xl">🏆</p><h3 className="mt-3 text-2xl font-bold">Well done!</h3><p className="mt-2 text-sm text-slate-500">You completed all {pack.questions.length} questions.</p><p className="mt-5 text-5xl font-bold text-indigo-700">{score}/{pack.questions.length}</p><p className="text-sm text-slate-500">Correct answers</p><button type="button" onClick={reset} className="mt-5 rounded-xl border px-4 py-3 text-sm font-semibold"><RotateCcw size={15} className="mr-2 inline"/>Try Again</button></div></Panel>}</div>}
    {tab==="flashcards"&&<Panel title="Flashcards"><p className="text-xs text-slate-500">Card {cardIndex+1} of {pack.cards.length}</p><button type="button" onClick={()=>setFlipped(v=>!v)} className="mt-3 flex min-h-40 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50 p-6 text-center"><span className="text-[10px] font-bold uppercase text-indigo-600">{flipped?"Answer":"Question"}</span><span className="mt-3 text-lg font-semibold text-indigo-950">{flipped?pack.cards[cardIndex].back:pack.cards[cardIndex].front}</span></button><div className="mt-4 flex justify-between"><button type="button" onClick={()=>{setCardIndex(i=>(i+pack.cards.length-1)%pack.cards.length);setFlipped(false)}} className="rounded-lg border px-4 py-2 text-sm">Previous</button><button type="button" onClick={()=>{setCardIndex(i=>(i+1)%pack.cards.length);setFlipped(false)}} className="rounded-lg bg-indigo-700 px-4 py-2 text-sm font-semibold text-white">Next card</button></div></Panel>}
    {tab==="games"&&<div className="space-y-4"><div><h2 className="text-lg font-semibold text-slate-900">Five Chapter Games</h2><p className="mt-1 text-sm text-slate-600">Complete each mini-game and read the explanation.</p></div><div className="grid gap-4 md:grid-cols-2">{pack.games.map(game=><MiniGame key={game.title} {...game}/>)}</div></div>}
    {tab==="challenges"&&<Panel title={"Chapter "+chapter+" reasoning challenge"}><p className="text-sm leading-7 text-slate-700">{pack.challenge}</p><div className="mt-4 rounded-xl bg-amber-50 p-4"><p className="text-xs font-bold uppercase text-amber-800">Solution guide</p><p className="mt-2 text-sm leading-6 text-amber-950">{pack.challengeAnswer}</p></div></Panel>}
    {tab==="assessment"&&<Panel title="Chapter assessment checklist"><p className="text-sm text-slate-600">You are ready to attempt a formal chapter assessment when you can:</p><ul className="mt-4 space-y-3 text-sm text-slate-700">{["Explain the chapter's main idea in your own words.","Solve practice questions and explain why the answer is correct.","Complete the five games without guessing.","Show each step in the reasoning challenge."].map(item=><li key={item} className="flex gap-2"><CheckCircle2 size={17} className="mt-0.5 text-emerald-600"/>{item}</li>)}</ul><p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">The formal timed test and automatic chapter unlock are not connected yet.</p></Panel>}
  </div>;
}

export default function ComputationalThinkingWorkspace({selectedChapter=1}:{selectedChapter?:number}) {
  if(selectedChapter===1)return <ChapterOneWorkspace selectedChapter={1}/>;
  if(chapterPacks[selectedChapter])return <ChapterPackWorkspace key={selectedChapter} chapter={selectedChapter}/>;
  return <div className="rounded-xl border border-slate-200 bg-white p-6"><h2 className="font-semibold">Chapter content is being prepared.</h2><p className="mt-2 text-sm text-slate-600">This chapter is not part of the current Beginner development milestone.</p></div>;
}
