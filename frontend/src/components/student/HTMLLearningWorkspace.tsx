"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, Code2, Gamepad2, Brain, Lightbulb, Sparkles } from "lucide-react";
import api from "@/services/api";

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

  function selectChapter(id: number) {
    const next = chapters.find((c) => c.id === id);
    setChapterId(id); setTopicId(next?.topics[0]?.id ?? null);
    setTab("learn"); setRevealed([]); setFeedback(""); setAnswer({});
  }

  if (loading) return <div className="rounded-2xl border bg-white p-8 text-sm text-slate-500">Loading HTML course…</div>;
  if (error) return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>;

  return <div className="grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
    <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3">
      <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400">HTML chapters</p>
      <nav className="space-y-1">{chapters.map((item) => <button key={item.id} onClick={() => selectChapter(item.id)} className={`w-full rounded-lg px-3 py-2.5 text-left text-sm ${chapterId === item.id ? "bg-blue-50 font-semibold text-blue-800" : "text-slate-600 hover:bg-slate-50"}`}>Chapter {item.chapter_number}<span className="mt-0.5 block text-xs leading-5">{item.title}</span></button>)}</nav>
    </aside>
    <section className="min-w-0 space-y-4">
      <div className="rounded-2xl bg-gradient-to-r from-indigo-700 to-blue-600 p-5 text-white sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">HTML for School Students</p>
        <h1 className="mt-2 text-2xl font-bold">{chapter ? `Chapter ${chapter.chapter_number}: ${chapter.title}` : "HTML learning"}</h1>
        <p className="mt-2 text-sm leading-6 text-blue-100">{chapter?.description || "Learn to create webpages step by step."}</p>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{tabs.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { setTab(id); setFeedback(""); }} className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium ${tab === id ? "border-blue-600 bg-blue-50 text-blue-800" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}><Icon size={17}/>{label}</button>)}</div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="mb-5"><h2 className="text-lg font-semibold text-slate-900">{tabs.find((t) => t.id === tab)?.label}</h2><p className="mt-1 text-sm text-slate-500">{tabs.find((t) => t.id === tab)?.help}</p></div>
        {tab === "learn" && <div className="space-y-4">{chapter?.topics.map((t) => <div key={t.id} className="space-y-3"><div><h3 className="font-semibold text-slate-900">{t.title}</h3><p className="text-sm text-slate-500">{t.description}</p></div>{t.materials.map((m) => { const body = textOf(m.content); const code = m.code || (["code_example","syntax"].includes(m.material_type) ? body : ""); return <article key={m.id} className="rounded-xl border border-slate-100 bg-slate-50 p-4"><p className="text-[10px] font-semibold uppercase tracking-wider text-blue-700">{m.material_type.replaceAll("_"," ")}</p><h4 className="mt-1 font-semibold text-slate-800">{m.title}</h4>{body && !code && <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">{body}</p>}{code && <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-4 text-xs leading-6 text-emerald-100"><code>{code}</code></pre>}</article>; })}</div>)}</div>}
        {tab === "code-lab" && <div className="space-y-3"><label className="block text-sm font-medium text-slate-700" htmlFor="html-editor">HTML editor</label><textarea id="html-editor" value={htmlCode} onChange={(e) => setHtmlCode(e.target.value)} spellCheck={false} className="min-h-[300px] w-full rounded-xl bg-slate-950 p-4 font-mono text-sm leading-6 text-emerald-100 outline-none focus:ring-2 focus:ring-blue-500"/><div className="rounded-xl border border-slate-200 p-3"><p className="mb-2 text-sm font-semibold text-slate-700">Live webpage preview</p><iframe title="HTML preview" sandbox="" srcDoc={htmlCode} className="h-72 w-full rounded-lg border bg-white"/></div></div>}
        {tab === "practice" && <div className="space-y-3">{items.map((item, index) => <article key={item.id} className="rounded-xl border border-slate-200 p-4"><p className="text-xs text-slate-400">Question {index+1}</p><h3 className="mt-1 font-medium text-slate-800">{item.question_text || item.title}</h3>{item.code_snippet && <pre className="mt-2 rounded bg-slate-950 p-3 text-xs text-emerald-100">{item.code_snippet}</pre>}<input value={answer[item.id] || ""} onChange={(e) => setAnswer((old) => ({...old,[item.id]:e.target.value}))} placeholder="Type your answer" className="mt-3 w-full rounded-lg border px-3 py-2 text-sm"/><button onClick={async () => { try { const {data} = await api.post("/learning/questions/"+item.id+"/check-answer/",{answer:answer[item.id] || ""}); setFeedback(data.message || (data.is_correct ? "Correct!" : "Try again.")); } catch { setFeedback("Could not check this answer. Please try again."); } }} className="mt-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white">Check answer</button></article>)}</div>}
        {tab === "flashcards" && <div className="grid gap-3 sm:grid-cols-2">{items.map((item,index) => <button key={item.id} onClick={() => setRevealed((old) => old.includes(item.id) ? old.filter((id)=>id!==item.id) : [...old,item.id])} className="min-h-36 rounded-xl border border-slate-200 p-5 text-left hover:border-blue-300"><p className="text-xs font-semibold uppercase text-blue-700">Card {index+1} · {revealed.includes(item.id) ? "Answer" : "Question"}</p><p className="mt-3 text-sm leading-6 text-slate-800">{revealed.includes(item.id) ? item.answer : item.question}</p><p className="mt-3 text-xs text-slate-400">{revealed.includes(item.id) ? "Click to see question" : "Click to reveal answer"}</p></button>)}</div>}
        {tab === "games" && <div className="grid gap-3 sm:grid-cols-2">{items.map((item) => <article key={item.id} className="rounded-xl border p-4"><h3 className="font-semibold">{item.title}</h3><p className="mt-2 text-sm text-slate-500">{item.description || item.game_type || "Interactive HTML activity"}</p></article>)}</div>}
        {tab === "challenge" && <div className="space-y-3">{items.map((item,index) => <article key={item.id} className="rounded-xl border border-slate-200 p-5"><p className="text-xs font-semibold uppercase text-indigo-700">Challenge {index+1}</p><h3 className="mt-1 font-semibold text-slate-900">{item.title}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{item.problem_statement || item.instructions}</p>{item.starter_code && <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-950 p-3 text-xs text-emerald-100">{item.starter_code}</pre>}{item.hints?.length ? <details className="mt-3 text-sm"><summary className="cursor-pointer font-medium text-blue-700">Show hints</summary><ul className="mt-2 list-disc pl-5">{item.hints.map((hint,i)=><li key={i}>{hint}</li>)}</ul></details> : null}</article>)}</div>}
        {activityLoading && <p className="text-sm text-slate-500">Loading activities…</p>}
        {!activityLoading && tab !== "learn" && tab !== "code-lab" && items.length === 0 && <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">Content for this section is being prepared for this chapter.</p>}
        {feedback && <p role="status" className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">{feedback}</p>}
      </div>
    </section>
  </div>;
}
