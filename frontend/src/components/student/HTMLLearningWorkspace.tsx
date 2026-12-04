"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, Code2, Gamepad2, Brain, Lightbulb, Sparkles } from "lucide-react";
import api from "@/services/api";
import HTMLChapter1Game from "@/components/student/HTMLChapter1Game";

type Material = { id: number; title: string; material_type: string; content: unknown; code: string; difficulty: string; order: number };
type Topic = { id: number; title: string; description: string; materials: Material[] };
type Chapter = { id: number; title: string; chapter_number: number; description: string; topics: Topic[] };
type Course = { id: number; title: string; chapters: Chapter[] };
type Dashboard = { areas: { courses: Course[] }[] };
type Item = { id: number; title?: string; question?: string; question_text?: string; answer?: string; problem_statement?: string; instructions?: string; starter_code?: string; code_snippet?: string; options?: unknown[]; hints?: string[]; description?: string; game_type?: string };
type Tab = "learn" | "practice" | "code-lab" | "flashcards" | "games" | "challenge";
const tabs: { id: Tab; label: string; icon: typeof BookOpen; help: string }[] = [
  { id: "learn", label: "Learn", icon: BookOpen, help: "Understand HTML concepts with explanations and examples." },
  { id: "practice", label: "Practice", icon: Lightbulb, help: "Check your understanding with short questions." },
  { id: "code-lab", label: "Code Lab", icon: Code2, help: "Write HTML and preview your webpage." },
  { id: "flashcards", label: "Flashcards", icon: Brain, help: "Revise important HTML terms and concepts." },
  { id: "games", label: "Games", icon: Gamepad2, help: "Explore interactive learning activities." },
  { id: "challenge", label: "My Challenge", icon: Sparkles, help: "Solve a practical webpage-building challenge." },
];
function arrayOf<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object" && Array.isArray((value as { results?: unknown }).results)) return (value as { results: T[] }).results;
  return [];
}
function textOf(value: unknown) { return typeof value === "string" ? value : value == null ? "" : JSON.stringify(value, null, 2); }

export default function HTMLLearningWorkspace({ selectedChapterId = null }: { selectedChapterId?: number | null }) {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [chapterId, setChapterId] = useState<number | null>(selectedChapterId);
  const [topicId, setTopicId] = useState<number | null>(null);
  const [tab, setTab] = useState<Tab>("learn");
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [activityLoading, setActivityLoading] = useState(false);
  const [error, setError] = useState("");
  const [revealed, setRevealed] = useState<number[]>([]);
  const [htmlCode, setHtmlCode] = useState("<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n  <meta charset=\"UTF-8\">\n  <title>My First Page</title>\n</head>\n<body>\n  <h1>Hello, world!</h1>\n  <p>I am learning HTML.</p>\n</body>\n</html>");
  const [answer, setAnswer] = useState<Record<number, string>>({});
  const [feedback, setFeedback] = useState("");
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [answerResults, setAnswerResults] = useState<Record<number, { is_correct: boolean; correct_answer: string; explanation: string; message: string }>>({});
  const [checkingAnswer, setCheckingAnswer] = useState(false);
  const chapter = useMemo(() => chapters.find((c) => c.id === chapterId) ?? null, [chapters, chapterId]);
  const topic = useMemo(() => chapter?.topics.find((t) => t.id === topicId) ?? null, [chapter, topicId]);

  useEffect(() => {
    let active = true;
    api.get<Dashboard>("/learning/student-dashboard/").then(({ data }) => {
      const course = data.areas.flatMap((a) => a.courses).find((c) => c.title.toLowerCase().includes("html"));
      if (!active) return;
      const list = course?.chapters ?? [];
      setChapters(list);
      const selected = list.find((c) => c.id === selectedChapterId) ?? list[0];
      setChapterId(selected?.id ?? null);
      setTopicId(selected?.topics[0]?.id ?? null);
    }).catch(() => { if (active) setError("We could not load your HTML course. Please try again."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (selectedChapterId && chapters.some((c) => c.id === selectedChapterId)) {
      setChapterId(selectedChapterId);
      setTopicId(chapters.find((c) => c.id === selectedChapterId)?.topics[0]?.id ?? null);
      setTab("learn");
    }
  }, [selectedChapterId, chapters]);

  useEffect(() => {
    if (!topicId || tab === "learn" || tab === "code-lab") { setItems([]); return; }
    const endpoint: Record<Exclude<Tab, "learn" | "code-lab">, string> = {
      practice: "questions", flashcards: "flashcards", games: "games", challenge: "challenges",
    };
    let active = true;
    setActivityLoading(true); setFeedback("");
    api.get("/learning/" + endpoint[tab] + "/", { params: { topic: topicId } })
      .then(({ data }) => { if (active) setItems(arrayOf<Item>(data)); })
      .catch(() => { if (active) { setItems([]); setFeedback("This activity is not available yet. Please try again later."); } })
      .finally(() => { if (active) setActivityLoading(false); });
    return () => { active = false; };
  }, [topicId, tab]);

  async function submitPracticeAnswer(questionId: number, submitted: string) {
    if (!submitted.trim() || checkingAnswer || answerResults[questionId]) return;
    setCheckingAnswer(true);
    setFeedback("");
    try {
      const response = await api.post("/learning/questions/" + questionId + "/check-answer/", { answer: submitted });
      setAnswerResults((old) => ({ ...old, [questionId]: response.data }));
    } catch {
      setFeedback("We could not check this answer. Please try again.");
    } finally {
      setCheckingAnswer(false);
    }
  }

  function selectChapter(id: number) {
    const next = chapters.find((c) => c.id === id);
    setChapterId(id); setTopicId(next?.topics[0]?.id ?? null);
    setTab("learn"); setRevealed([]); setFeedback(""); setAnswer({});
  }

  if (loading) return <div className="rounded-2xl border bg-white p-8 text-sm text-slate-500">Loading HTML course…</div>;
  if (error) return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>;

  return <main className="mx-auto max-w-6xl p-4 sm:p-7">
    <div className="mb-6">
      <p className="text-sm font-medium text-blue-700">Beginner · HTML for School Students</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">HTML for School Students</h1>
      <p className="mt-2 text-base text-slate-600">Learn to create webpages step by step, chapter by chapter.</p>
    </div>

    {chapter && <div className="mb-5 flex flex-wrap gap-2">
      {chapter.topics.map((item) => <button key={item.id} onClick={() => { setTopicId(item.id); setTab("learn"); setFeedback(""); }} className={`rounded-full px-3 py-1.5 text-sm ${topicId === item.id ? "bg-blue-700 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>{item.title}</button>)}
    </div>}

    <div className="mb-6 grid grid-cols-3 gap-2 sm:grid-cols-6">
      {tabs.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { setTab(id); setFeedback(""); }} className={`flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border px-2 py-3 text-xs font-semibold transition ${tab === id ? "border-blue-200 bg-blue-50 text-blue-800 shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50/50"}`}><Icon size={19}/>{label}</button>)}
    </div>

    <div className="mb-4">
      <h2 className="text-lg font-semibold text-slate-900">{tabs.find((item) => item.id === tab)?.label}</h2>
      <p className="mt-1 text-sm text-slate-500">{topic?.title ? topic.title + " · " : ""}{tabs.find((item) => item.id === tab)?.help}</p>
    </div>

    {tab === "learn" && (topic ? <div className="space-y-4">
      {topic.materials.length ? topic.materials.map((m) => {
        const body = textOf(m.content);
        const code = m.code || (["code_example", "syntax", "expected_output"].includes(m.material_type) ? body : "");
        return <article key={m.id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><span className="text-xs font-semibold uppercase tracking-wider text-blue-700">{m.material_type.replaceAll("_", " ")}</span><span className="text-xs text-slate-400">{m.difficulty}</span></div>
          <h3 className="mt-2 text-lg font-semibold text-slate-900">{m.title}</h3>
          {body && !code && <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{body}</p>}
          {code && <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm leading-6 text-emerald-100"><code>{code}</code></pre>}
        </article>;
      }) : <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-sm text-slate-500">Lesson notes for this topic are being prepared.</div>}
    </div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-sm text-slate-500">Choose a topic from the chapter list to start learning.</div>)}

    {tab === "code-lab" && <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h3 className="font-semibold text-slate-900">HTML Code Lab</h3><p className="mt-1 text-sm text-slate-500">Write HTML and see your webpage update in the live preview.</p>
      <label className="mt-4 block text-sm font-medium text-slate-700" htmlFor="html-editor">HTML editor</label>
      <textarea id="html-editor" value={htmlCode} onChange={(e) => setHtmlCode(e.target.value)} spellCheck={false} className="mt-2 min-h-[300px] w-full rounded-xl border border-slate-700 bg-slate-950 p-4 font-mono text-sm leading-6 text-emerald-100 outline-none focus:ring-2 focus:ring-blue-500"/>
      <div className="mt-4 rounded-xl border border-slate-200 p-3"><p className="mb-2 text-sm font-semibold text-slate-700">Live webpage preview</p><iframe title="HTML preview" sandbox="" srcDoc={htmlCode} className="h-72 w-full rounded-lg border bg-white"/></div>
    </div>}

    {tab === "practice" && (() => {
      if (!items.length) return null;
      const item = items[practiceIndex];
      if (!item) {
        const correctCount = Object.values(answerResults).filter((result) => result.is_correct).length;
        const attemptedCount = Object.keys(answerResults).length;
        const incorrectCount = attemptedCount - correctCount;
        const totalMarks = items.length;
        const percentage = totalMarks ? Math.round((correctCount / totalMarks) * 100) : 0;
        return <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-3xl">🏆</div>
            <h3 className="mt-4 text-2xl font-bold text-slate-900">Practice Completed!</h3>
            <p className="mt-2 text-sm text-slate-500">Here is your performance for {chapter?.title || "this chapter"}.</p>
            <p className="mt-6 text-5xl font-bold text-blue-700">{percentage}%</p>
            <p className="mt-1 text-sm font-medium text-slate-500">Overall score</p>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-4 text-center"><p className="text-2xl font-bold text-slate-900">{items.length}</p><p className="mt-1 text-xs text-slate-500">Total questions</p></div>
            <div className="rounded-xl bg-green-50 p-4 text-center"><p className="text-2xl font-bold text-green-700">{correctCount}</p><p className="mt-1 text-xs text-green-700">Correct</p></div>
            <div className="rounded-xl bg-red-50 p-4 text-center"><p className="text-2xl font-bold text-red-700">{incorrectCount}</p><p className="mt-1 text-xs text-red-700">Incorrect</p></div>
            <div className="rounded-xl bg-blue-50 p-4 text-center"><p className="text-2xl font-bold text-blue-700">{correctCount}/{totalMarks}</p><p className="mt-1 text-xs text-blue-700">Marks</p></div>
          </div>
          <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600" style={{ width: percentage + "%" }} /></div>
          <p className="mt-3 text-center text-sm text-slate-600">You answered {attemptedCount} of {items.length} questions.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button onClick={() => { setPracticeIndex(0); setAnswer({}); setAnswerResults({}); setFeedback(""); }} className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800">Try Again</button>
            <button onClick={() => { setTab("learn"); setPracticeIndex(0); }} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Review Lesson</button>
          </div>
        </div>;
      }
      const result = answerResults[item.id];
      const submittedAnswer = answer[item.id] ?? "";
      return <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-center justify-between gap-3"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">Question {practiceIndex + 1} of {items.length}</span><span className="text-xs font-medium capitalize text-slate-500">Practice</span></div>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: String(((practiceIndex + 1) / items.length) * 100) + "%" }} /></div>
        <h3 className="mt-6 text-lg font-semibold leading-8 text-slate-900">{item.question_text || item.title || item.question || "Practice question"}</h3>
        {item.code_snippet && <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm leading-6 text-emerald-100"><code>{item.code_snippet}</code></pre>}
        <fieldset className="mt-6 space-y-3" disabled={Boolean(result) || checkingAnswer}>
          <legend className="mb-3 text-sm font-semibold text-slate-700">Choose the correct answer</legend>
          {arrayOf<string>(item.options).map((option, index) => (
            <label key={index} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition ${submittedAnswer === option ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-white hover:border-blue-300"} ${result && option === result.correct_answer ? "border-green-400 bg-green-50" : ""}`}>
              <input type="radio" name={`html-practice-option-${item.id}`} value={option} checked={submittedAnswer === option} onChange={() => setAnswer((old) => ({ ...old, [item.id]: option }))} className="mt-0.5 h-4 w-4 accent-blue-700" />
              <span>{String.fromCharCode(65 + index)}. {option}</span>
            </label>
          ))}
        </fieldset>
        {!result ? <button disabled={!submittedAnswer || checkingAnswer} onClick={() => void submitPracticeAnswer(item.id, submittedAnswer)} className="mt-4 inline-flex items-center justify-center rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50">{checkingAnswer ? "Checking…" : "Submit Answer"}</button> : <div className="mt-5 space-y-3" aria-live="polite">
          <div className={result.is_correct ? "rounded-xl border border-green-200 bg-green-50 p-4 text-green-800" : "rounded-xl border border-red-200 bg-red-50 p-4 text-red-800"}><p className="font-semibold">{result.is_correct ? "✓ Correct answer!" : "✕ Not quite — review the correct answer."}</p>{!result.is_correct && <p className="mt-2 text-sm"><strong>Correct answer:</strong> {result.correct_answer}</p>}</div>
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-6 text-green-800"><p className="font-semibold">Explanation</p><p className="mt-1">{result.explanation}</p></div>
          <button onClick={() => setPracticeIndex((index) => index + 1)} className="inline-flex items-center justify-center rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800">{practiceIndex + 1 < items.length ? "Next Question" : "Finish Practice"}</button>
        </div>}
      </div>;
    })()}

    {tab === "flashcards" && <div className="grid gap-4 sm:grid-cols-2">{items.map((item,index) => { const flipped = revealed.includes(item.id); return <button key={item.id} type="button" aria-pressed={flipped} onClick={() => setRevealed((old) => flipped ? old.filter((id)=>id!==item.id) : [...old,item.id])} className={`min-h-40 rounded-2xl border p-6 text-left shadow-sm ${flipped ? "border-green-300 bg-green-50" : "border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50"}`}><span className="text-xs font-semibold uppercase tracking-wider text-blue-700">{flipped ? "Answer · Tap to flip" : "Question · Tap to flip"}</span><p className="mt-5 text-lg font-semibold leading-7 text-slate-900">{flipped ? item.answer : item.question}</p></button>; })}</div>}

    {tab === "games" && (chapter?.chapter_number === 1 ? <HTMLChapter1Game /> : <div className="grid gap-4 sm:grid-cols-2">{items.map((item) => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="font-semibold text-slate-900">{item.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{item.description || item.game_type || "Interactive HTML activity"}</p></article>)}</div>)}

    {tab === "challenge" && <div className="space-y-4">{items.map((item,index) => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Challenge {index+1}</p><h3 className="mt-2 font-semibold text-slate-900">{item.title}</h3><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{item.problem_statement || item.instructions}</p>{item.starter_code && <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm text-emerald-100">{item.starter_code}</pre>}{item.hints?.length ? <details className="mt-4 text-sm"><summary className="cursor-pointer font-medium text-blue-700">Show hints</summary><ul className="mt-2 list-disc pl-5">{item.hints.map((hint,i)=><li key={i}>{hint}</li>)}</ul></details> : null}</article>)}</div>}

    {activityLoading && <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Loading activities…</div>}
    {!loading && !activityLoading && tab !== "learn" && tab !== "code-lab" && items.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center text-sm text-slate-500">{feedback || "Content for this section is being prepared for this chapter."}</div>}
    {feedback && <p role="status" className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">{feedback}</p>}
  </main>;
}
