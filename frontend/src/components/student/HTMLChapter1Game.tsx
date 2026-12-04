"use client";

import { useMemo, useState } from "react";

const ROUNDS = [
  { prompt: "Which tag creates the main heading on a webpage?", choices: ["<h1>", "<p>", "<img>", "<br>"], answer: "<h1>", explain: "The h1 element represents the main heading of a page." },
  { prompt: "Which tag is used for a paragraph?", choices: ["<body>", "<p>", "<title>", "<a>"], answer: "<p>", explain: "The p element groups a paragraph of text." },
  { prompt: "Which tag contains the visible page content?", choices: ["<head>", "<meta>", "<body>", "<html>"], answer: "<body>", explain: "The body element contains the content displayed in the browser window." },
  { prompt: "What does HTML help a browser understand?", choices: ["The structure of a webpage", "The computer's battery level", "The internet speed", "The screen brightness"], answer: "The structure of a webpage", explain: "HTML describes the structure and meaning of webpage content." },
  { prompt: "Which declaration tells the browser this is an HTML5 document?", choices: ["<html5>", "<!DOCTYPE html>", "<head html>", "<start>"], answer: "<!DOCTYPE html>", explain: "The doctype declaration is placed at the top of an HTML document." },
];

export default function HTMLChapter1Game() {
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState("");
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const current = ROUNDS[round];
  const percent = useMemo(() => Math.round((score / ROUNDS.length) * 100), [score]);

  function checkAnswer() {
    if (!selected || checked) return;
    setChecked(true);
    if (selected === current.answer) setScore((value) => value + 1);
  }

  function nextRound() {
    if (round === ROUNDS.length - 1) {
      setFinished(true);
      return;
    }
    setRound((value) => value + 1);
    setSelected("");
    setChecked(false);
  }

  function restart() {
    setRound(0);
    setSelected("");
    setChecked(false);
    setScore(0);
    setFinished(false);
  }

  if (finished) return <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
    <div className="text-center">
      <div className="text-5xl">🏆</div>
      <p className="mt-3 text-sm font-semibold uppercase tracking-wider text-blue-700">Tag Detective complete</p>
      <h3 className="mt-2 text-3xl font-bold text-slate-900">{score} / {ROUNDS.length}</h3>
      <p className="mt-1 text-slate-600">You scored {percent}%</p>
      <div className="mx-auto mt-5 h-3 max-w-md overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{ width: percent + "%" }} /></div>
      <p className="mt-5 text-sm text-slate-600">{score === ROUNDS.length ? "Perfect detective work! You know your HTML basics." : "Good effort. Replay the game to strengthen your HTML basics."}</p>
      <button onClick={restart} className="mt-6 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800">Play Again</button>
    </div>
  </section>;

  return <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Chapter 1 game</p><h3 className="mt-1 text-xl font-bold text-slate-900">🕵️ Tag Detective</h3><p className="mt-1 text-sm text-slate-500">Find the right HTML tag or concept to solve each clue.</p></div>
      <span className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-semibold text-blue-800">Score: {score}/{ROUNDS.length}</span>
    </div>
    <div className="mt-5 flex items-center justify-between text-xs font-medium text-slate-500"><span>Clue {round + 1} of {ROUNDS.length}</span><span>{Math.round(((round + 1) / ROUNDS.length) * 100)}% complete</span></div>
    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: ((round + 1) / ROUNDS.length) * 100 + "%" }} /></div>
    <div className="mt-6 rounded-xl bg-slate-50 p-5"><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Your clue</p><p className="mt-2 text-lg font-semibold leading-7 text-slate-900">{current.prompt}</p></div>
    <fieldset className="mt-5 space-y-3" disabled={checked}>
      <legend className="mb-3 text-sm font-semibold text-slate-700">Choose your answer</legend>
      {current.choices.map((choice, index) => <label key={choice} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm transition ${selected === choice ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-blue-300"} ${checked && choice === current.answer ? "border-green-400 bg-green-50" : ""}`}>
        <input type="radio" name="html-tag-detective" value={choice} checked={selected === choice} onChange={() => setSelected(choice)} className="h-4 w-4 accent-blue-700" />
        <span className="font-medium text-slate-800">{String.fromCharCode(65 + index)}. {choice}</span>
      </label>)}
    </fieldset>
    {checked && <div aria-live="polite" className={`mt-5 rounded-xl p-4 text-sm ${selected === current.answer ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-900"}`}>
      <p className="font-semibold">{selected === current.answer ? "Correct! Great detective work." : "Not quite. The correct answer is " + current.answer + "."}</p>
      <p className="mt-1 leading-6">{current.explain}</p>
    </div>}
    {!checked ? <button onClick={checkAnswer} disabled={!selected} className="mt-5 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50">Check Answer</button> : <button onClick={nextRound} className="mt-5 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800">{round === ROUNDS.length - 1 ? "See My Result" : "Next Clue"}</button>}
  </section>;
}
