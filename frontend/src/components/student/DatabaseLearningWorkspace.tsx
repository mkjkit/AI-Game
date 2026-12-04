"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, Brain, Gamepad2, Lightbulb } from "lucide-react";
import api from "@/services/api";
import DatabaseTopicActivities from "@/components/student/DatabaseTopicActivities";
import DatabaseGameCatalogue from "@/components/student/DatabaseGameCatalogue";

type Material = { id: number; title: string; material_type: string; content: unknown; code: string; difficulty: string };
type Topic = { id: number; title: string; description: string; materials: Material[] };
type Chapter = { id: number; title: string; chapter_number: number; description: string; topics: Topic[] };
type Course = { id: number; title: string; description: string; difficulty: string; chapters: Chapter[] };
type Dashboard = { grade: number | null; areas: { courses: Course[] }[] };
type Tab = "learn" | "practice" | "games";

const tabs: { id: Tab; label: string; icon: typeof BookOpen; help: string }[] = [
  { id: "learn", label: "Learn", icon: BookOpen, help: "Read the lesson notes and examples for the selected topic." },
  { id: "practice", label: "Practice & Flashcards", icon: Brain, help: "Test your understanding and revise key database concepts." },
  { id: "games", label: "Games", icon: Gamepad2, help: "Apply what you have learned through chapter games." },
];

function materialText(value: unknown) {
  if (typeof value === "string") return value;
  return value == null ? "" : JSON.stringify(value, null, 2);
}

export default function DatabaseLearningWorkspace() {
  const [course, setCourse] = useState<Course | null>(null);
  const [chapterId, setChapterId] = useState<number | null>(null);
  const [topicId, setTopicId] = useState<number | null>(null);
  const [tab, setTab] = useState<Tab>("learn");
  const [grade, setGrade] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const chapter = useMemo(() => course?.chapters.find((item) => item.id === chapterId) ?? null, [course, chapterId]);
  const topic = useMemo(() => chapter?.topics.find((item) => item.id === topicId) ?? null, [chapter, topicId]);

  useEffect(() => {
    let active = true;
    api.get<Dashboard>("/learning/student-dashboard/")
      .then(({ data }) => {
        if (!active) return;
        const selected = data.areas.flatMap((area) => area.courses).find((item) => item.title.toLowerCase() === "database basics") ?? null;
        setCourse(selected);
        setGrade(data.grade);
        const firstChapter = selected?.chapters[0] ?? null;
        setChapterId(firstChapter?.id ?? null);
        setTopicId(firstChapter?.topics[0]?.id ?? null);
      })
      .catch(() => { if (active) setError("We could not load your Database Basics course. Please try again."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function chooseChapter(id: number) {
    const selected = course?.chapters.find((item) => item.id === id);
    setChapterId(id);
    setTopicId(selected?.topics[0]?.id ?? null);
    setTab("learn");
  }

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Loading Database Basics…</div>;
  if (error) return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>;
  if (!course) return <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">Database Basics is not published for your grade yet.</div>;

  return <main className="mx-auto max-w-6xl p-4 sm:p-7">
    <div className="mb-6">
      <p className="text-sm font-medium text-cyan-700">{course.difficulty || "Beginner"} · Grade {grade ?? "—"}</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{course.title}</h1>
      <p className="mt-2 text-base text-slate-600">{course.description || "Learn database concepts step by step, chapter by chapter."}</p>
    </div>

    <div className="mb-5 flex flex-wrap gap-2" aria-label="Database chapters">
      {course.chapters.map((item) => <button key={item.id} type="button" onClick={() => chooseChapter(item.id)} className={`rounded-full px-3 py-1.5 text-sm transition ${chapterId === item.id ? "bg-cyan-700 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-cyan-50"}`}>Chapter {item.chapter_number}: {item.title}</button>)}
    </div>

    {chapter && <div className="mb-5 flex flex-wrap gap-2" aria-label="Chapter topics">
      {chapter.topics.map((item) => <button key={item.id} type="button" onClick={() => { setTopicId(item.id); setTab("learn"); }} className={`rounded-full px-3 py-1.5 text-sm transition ${topicId === item.id ? "bg-cyan-700 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-cyan-50"}`}>{item.title}</button>)}
    </div>}

    <div className="mb-6 grid grid-cols-1 gap-2 sm:grid-cols-3">
      {tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => setTab(id)} className={`flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border px-3 py-3 text-xs font-semibold transition ${tab === id ? "border-cyan-200 bg-cyan-50 text-cyan-800 shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-cyan-200 hover:bg-cyan-50/50"}`}><Icon size={19} />{label}</button>)}
    </div>

    <div className="mb-4">
      <h2 className="text-lg font-semibold text-slate-900">{tabs.find((item) => item.id === tab)?.label}</h2>
      <p className="mt-1 text-sm text-slate-500">{topic?.title ? topic.title + " · " : ""}{tabs.find((item) => item.id === tab)?.help}</p>
    </div>

    {tab === "learn" && (topic ? <div className="space-y-4">
      <div className="rounded-2xl border border-cyan-100 bg-cyan-50/60 p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-cyan-800">Chapter {chapter?.chapter_number}</p>
        <h3 className="mt-2 text-lg font-semibold text-slate-900">{topic.title}</h3>
        {topic.description && <p className="mt-2 text-sm leading-7 text-slate-700">{topic.description}</p>}
      </div>
      {topic.materials.length ? topic.materials.map((material) => {
        const body = materialText(material.content);
        const code = material.code || (["code_example", "syntax", "expected_output"].includes(material.material_type) ? body : "");
        return <article key={material.id} className={`rounded-2xl border p-5 sm:p-6 ${material.material_type === "note" ? "border-amber-200 bg-amber-50" : "border-slate-200 bg-white"}`}>
          <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold uppercase tracking-wider text-cyan-800">{material.material_type.replaceAll("_", " ")}</p>{material.difficulty && <span className="text-[10px] text-slate-400">{material.difficulty}</span>}</div>
          <h3 className="mt-2 text-lg font-semibold text-slate-900">{material.title}</h3>
          {body && !code && <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{body}</p>}
          {code && <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm leading-6 text-emerald-100"><code>{code}</code></pre>}
        </article>;
      }) : <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">Lesson material for this topic is being prepared.</div>}
    </div> : <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">Select a chapter and topic to begin.</div>)}

    {tab === "practice" && (topic ? <DatabaseTopicActivities topicId={topic.id} /> : <div className="rounded-xl border bg-white p-8 text-sm text-slate-500">Select a topic to load its practice activities.</div>)}

    {tab === "games" && (chapter ? <DatabaseGameCatalogue chapterNumber={chapter.chapter_number} courseId={course.id} /> : <div className="rounded-xl border bg-white p-8 text-sm text-slate-500">Select a chapter to load its games.</div>)}
  </main>;
}
