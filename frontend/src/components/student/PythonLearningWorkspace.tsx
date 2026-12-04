"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, BookOpen, Brain, CheckCircle2, ChevronDown, ChevronRight,
  Code2, Gamepad2, Lightbulb, LoaderCircle, Menu, Play, RotateCcw,
  Save, Sparkles, X,
} from "lucide-react";
import api from "@/services/api";
import ChapterOneGames from "@/components/student/ChapterOneGames";
import ChapterGames from "@/components/student/ChapterGames";
import ChapterGames6to9 from "@/components/student/ChapterGames6to9";
import ChapterGames10to15 from "@/components/student/ChapterGames10to15";
import ChapterGames16to17 from "@/components/student/ChapterGames16to17";

type Material = {
  id: number; title: string; material_type: string; content: unknown;
  code: string; difficulty: string; order: number;
};
type Topic = { id: number; title: string; description: string; order: number; materials: Material[] };
type Chapter = { id: number; title: string; chapter_number: number; description: string; order: number; topics: Topic[] };
type Course = { id: number; title: string; description: string; difficulty: string; chapters: Chapter[] };
type Dashboard = {
  student: { first_name: string; last_name: string; username: string };
  grade: number | null; school: string | null;
  areas: { id: number; name: string; icon: string; courses: Course[] }[];
};
type Activity = Record<string, unknown> & { id: number; title?: string; question?: string; question_text?: string; answer?: string; code_snippet?: string };
type AnswerResult = { is_correct: boolean; correct_answer: string; explanation: string; message: string };

type SectionKey = "learn" | "practice" | "code-lab" | "flashcards" | "games" | "challenge";
const sections: { key: SectionKey; label: string; icon: typeof BookOpen; helper: string }[] = [
  { key: "learn", label: "Learn", icon: BookOpen, helper: "Understand the concept with simple explanations and examples." },
  { key: "practice", label: "Practice", icon: Lightbulb, helper: "Try guided exercises and check your understanding." },
  { key: "code-lab", label: "Code Lab", icon: Code2, helper: "Explore code in a focused coding workspace." },
  { key: "flashcards", label: "Flashcards", icon: Brain, helper: "Revise key ideas with quick question-and-answer cards." },
  { key: "games", label: "Games", icon: Gamepad2, helper: "Learn by playing concept-based activities." },
  { key: "challenge", label: "My Challenge", icon: Sparkles, helper: "Solve a coding problem and test your solution." },
];

function asArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object" && Array.isArray((value as { results?: unknown }).results)) {
    return (value as { results: T[] }).results;
  }
  return [];
}
function displayContent(value: unknown) {
  if (typeof value === "string") return value;
  if (value === null || value === undefined) return "";
  return JSON.stringify(value, null, 2);
}

export default function PythonLearningWorkspace({ embedded = false, selectedChapterId = null }: { embedded?: boolean; selectedChapterId?: number | null }) {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [chapterId, setChapterId] = useState<number | null>(null);
  const [topicId, setTopicId] = useState<number | null>(null);
  const [section, setSection] = useState<SectionKey>("learn");
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [activityLoading, setActivityLoading] = useState(false);
  const [error, setError] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [revealedCards, setRevealedCards] = useState<number[]>([]);
  const [code, setCode] = useState("print(2 + 3)");
  const [output, setOutput] = useState("");
  const [answer, setAnswer] = useState<Record<number, string>>({});
  const [feedback, setFeedback] = useState("");
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [answerResults, setAnswerResults] = useState<Record<number, AnswerResult>>({});
  const [checkingAnswer, setCheckingAnswer] = useState(false);

  useEffect(() => {
    let active = true;
    api.get<Dashboard>("/learning/student-dashboard/")
      .then(({ data }) => {
        if (!active) return;
        setDashboard(data);
        const pythonCourses = data.areas.flatMap((area) => area.courses)
          .filter((item) => item.title.toLowerCase().includes("python"));
        // Keep the dashboard's selected chapter/course. The textbook practice
        // course is separate and must not replace the populated Learn/Flashcards
        // course when it contains only the new Chapter 6 practice topic.
        const selectedCourse = selectedChapterId
          ? pythonCourses.find((item) => item.chapters.some((chapter) => chapter.id === selectedChapterId))
          : undefined;
        const python = selectedCourse ?? [...pythonCourses].sort(
          (left, right) => right.chapters.length - left.chapters.length
        )[0];
        setCourse(python ?? null);
        const firstChapter = python?.chapters[0];
        const firstTopic = firstChapter?.topics[0];
        setChapterId(firstChapter?.id ?? null);
        setTopicId(firstTopic?.id ?? null);
      })
      .catch(() => { if (active) setError("We could not load your Python course. Please sign in again or try later."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!selectedChapterId || !course?.chapters.some((item) => item.id === selectedChapterId)) return;
    const nextChapter = course.chapters.find((item) => item.id === selectedChapterId);
    setChapterId(selectedChapterId);
    setTopicId(nextChapter?.topics[0]?.id ?? null);
    setSection("learn");
    setRevealedCards([]);
  }, [selectedChapterId, course]);

  const chapter = useMemo(() => course?.chapters.find((item) => item.id === chapterId) ?? null, [course, chapterId]);
  const topic = useMemo(() => chapter?.topics.find((item) => item.id === topicId) ?? null, [chapter, topicId]);
  const textbookPracticeTopicId = useMemo(() => {
    const textbookCourse = dashboard?.areas.flatMap((area) => area.courses)
      .find((item) => item.title === "Python Programming for School Students");
    const chapterNumber = chapter?.chapter_number;
    if (!chapterNumber) return null;
    return textbookCourse?.chapters.find((item) => item.chapter_number === chapterNumber)?.topics[0]?.id ?? null;
  }, [dashboard, chapter?.chapter_number]);
  // Use the dedicated textbook question bank whenever this chapter exists
  // in the textbook course. Do not silently fall back to the original course
  // topic: that would call practice-exercises and return an empty list.
  const usesTextbookQuestionBank = section === "practice" && textbookPracticeTopicId !== null;
  const practiceTopicId = usesTextbookQuestionBank ? textbookPracticeTopicId : topicId;

  useEffect(() => {
    const requestTopicId = section === "practice" ? practiceTopicId : topicId;
    if (!requestTopicId || section === "learn") { setActivities([]); return; }
    let active = true;
    setActivityLoading(true);
    setFeedback("");
    const endpoint: Record<Exclude<SectionKey, "learn">, string> = {
      practice: usesTextbookQuestionBank ? "questions" : "practice-exercises",
      "code-lab": "code-lab-exercises",
      flashcards: "flashcards", games: "games", challenge: "challenges",
    };
    api.get("/learning/" + endpoint[section] + "/", { params: { topic: requestTopicId } })
      .then(({ data }) => {
        if (active) {
          setActivities(asArray<Activity>(data));
          if (section === "practice") { setPracticeIndex(0); setAnswerResults({}); setAnswer({}); }
        }
      })
      .catch(() => { if (active) { setActivities([]); setFeedback("This section could not be loaded from the API yet."); } })
      .finally(() => { if (active) setActivityLoading(false); });
    return () => { active = false; };
  }, [topicId, practiceTopicId, section, chapter, usesTextbookQuestionBank]);

  function chooseTopic(nextChapterId: number, nextTopicId: number) {
    setChapterId(nextChapterId);
    setTopicId(nextTopicId);
    setSection("learn");
    setMobileNav(false);
    setRevealedCards([]);
    setFeedback("");
  }

  async function submitPracticeAnswer(questionId: number, submitted: string) {
    if (!submitted.trim() || checkingAnswer || answerResults[questionId]) return;
    setCheckingAnswer(true);
    setFeedback("");
    try {
      const response = await api.post<AnswerResult>("/learning/questions/" + questionId + "/check-answer/", { answer: submitted });
      setAnswerResults((old) => ({ ...old, [questionId]: response.data }));
    } catch {
      setFeedback("We could not check this answer. Please try again.");
    } finally {
      setCheckingAnswer(false);
    }
  }

  function runExample() {
    const trimmed = code.trim();
    const printMatch = trimmed.match(/^print\(([\s\S]*)\)$/);
    if (!printMatch) {
      setOutput("This first preview supports simple print(expression) examples. Full Python execution will be connected in the next coding step.");
      return;
    }
    const expression = printMatch[1].trim();
    const arithmetic = expression.match(/^(-?\\d+(?:\\.\\d+)?)\\s*([+*/-])\\s*(-?\\d+(?:\\.\\d+)?)$/);
    if (arithmetic) {
      const left = Number(arithmetic[1]);
      const right = Number(arithmetic[3]);
      const result = arithmetic[2] === "+" ? left + right
        : arithmetic[2] === "-" ? left - right
        : arithmetic[2] === "*" ? left * right
        : right === 0 ? null : left / right;
      setOutput(result === null ? "Division by zero is not allowed." : String(result));
      return;
    }
    const quoted = expression.match(/^(['"])([\\s\\S]*)\\1$/);
    setOutput(quoted ? quoted[2] : "Preview supports simple two-number arithmetic and quoted text inside print().");
  }

  function renderLearn() {
    if (!topic) return <EmptyState message="Choose a topic from the chapter list to start learning." />;
    return <div className="space-y-4">
      {topic.materials.length ? topic.materials.map((material) => {
        const text = displayContent(material.content);
        const codeText = material.code || (["code_example", "syntax", "expected_output"].includes(material.material_type) ? text : "");
        return <article key={material.id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><span className="text-xs font-semibold uppercase tracking-wider text-blue-700">{material.material_type.replaceAll("_", " ")}</span><span className="text-xs text-slate-400">{material.difficulty}</span></div>
          <h3 className="mt-2 text-lg font-semibold text-slate-900">{material.title}</h3>
          {text && !codeText && <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{text}</p>}
          {codeText && <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm leading-6 text-emerald-100"><code>{codeText}</code></pre>}
        </article>;
      }) : <EmptyState message="Lesson notes and examples for this topic are being prepared." />}
    </div>;
  }

  function renderActivities() {
    if (section === "games" && chapter?.chapter_number === 1) return <ChapterOneGames />;
    if (section === "games" && chapter?.chapter_number && chapter.chapter_number >= 2 && chapter.chapter_number <= 5) {
      return <ChapterGames chapterNumber={chapter.chapter_number as 2 | 3 | 4 | 5} />;
    }
    if (section === "games" && chapter?.chapter_number && chapter.chapter_number >= 6 && chapter.chapter_number <= 9) {
      return <ChapterGames6to9 chapterNumber={chapter.chapter_number as 6 | 7 | 8 | 9} />;
    }
    if (section === "games" && chapter?.chapter_number && chapter.chapter_number >= 10 && chapter.chapter_number <= 15) {
      return <ChapterGames10to15 chapterNumber={chapter.chapter_number as 10 | 11 | 12 | 13 | 14 | 15} />;
    }
    if (section === "games" && (chapter?.chapter_number === 16 || chapter?.chapter_number === 17)) {
      return <ChapterGames16to17 chapterNumber={chapter.chapter_number as 16 | 17} />;
    }
    if (activityLoading) return <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-500"><LoaderCircle className="animate-spin" size={18} />Loading this section…</div>;
    if (section === "code-lab") return <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h3 className="font-semibold text-slate-900">Python Code Lab</h3><p className="mt-1 text-sm text-slate-500">Write a small program and run the preview.</p>
      {activities.map((item) => <div key={item.id} className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-900">{String(item.title ?? "Exercise")}: {String(item.instructions ?? "")}</div>)}
      <textarea aria-label="Python code editor" value={code} onChange={(event) => setCode(event.target.value)} spellCheck={false} className="mt-4 min-h-48 w-full rounded-xl border border-slate-700 bg-slate-950 p-4 font-mono text-sm leading-6 text-emerald-100 outline-none focus:ring-2 focus:ring-blue-500" />
      <div className="mt-3 flex flex-wrap gap-2"><button onClick={runExample} className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"><Play size={16} />Run preview</button><button onClick={() => { setCode("print(2 + 3)"); setOutput(""); }} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><RotateCcw size={15} />Reset</button><button onClick={() => { sessionStorage.setItem("python_code_draft", code); setFeedback("Draft saved in this browser."); }} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Save size={15} />Save draft</button></div>
      {output && <div className="mt-4 rounded-xl bg-slate-950 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Output</p><pre className="mt-2 whitespace-pre-wrap text-sm text-emerald-300">{output}</pre></div>}
      <p className="mt-3 text-xs text-slate-400">This is a limited preview, not a secure full Python runtime. We will connect a sandboxed Python runner separately.</p>
    </div>;
    if (section === "practice") {
      if (!activities.length) return <EmptyState message={feedback || "No published practice questions are available for this topic yet."} />;
      const item = activities[practiceIndex];
      if (!item) return <EmptyState message="You have completed this practice set." />;
      const result = answerResults[item.id];
      const submittedAnswer = answer[item.id] ?? "";
      return <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-center justify-between gap-3"><span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">Question {practiceIndex + 1} of {activities.length}</span><span className="text-xs font-medium capitalize text-slate-500">{String(item.difficulty ?? "practice")}</span></div>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: String(((practiceIndex + 1) / activities.length) * 100) + "%" }} /></div>
        <h3 className="mt-6 text-lg font-semibold leading-8 text-slate-900">{String(item.question_text ?? item.title ?? item.question ?? "Practice question")}</h3>
        {item.code_snippet ? <pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm leading-6 text-emerald-100"><code>{String(item.code_snippet)}</code></pre> : null}
        <fieldset className="mt-6 space-y-3" disabled={Boolean(result) || checkingAnswer}>
          <legend className="mb-3 text-sm font-semibold text-slate-700">Choose the correct answer</legend>
          {asArray<string>(item.options).map((option, index) => (
            <label key={index} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition ${submittedAnswer === option ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-white hover:border-blue-300"} ${result && option === result.correct_answer ? "border-green-400 bg-green-50" : ""}`}>
              <input type="radio" name={`practice-option-${item.id}`} value={option} checked={submittedAnswer === option} onChange={() => setAnswer((old) => ({ ...old, [item.id]: option }))} className="mt-0.5 h-4 w-4 accent-blue-700" />
              <span>{String.fromCharCode(65 + index)}. {option}</span>
            </label>
          ))}
        </fieldset>
        {!result ? <button disabled={!submittedAnswer || checkingAnswer} onClick={() => void submitPracticeAnswer(item.id, submittedAnswer)} className="mt-4 inline-flex items-center justify-center rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50">{checkingAnswer ? "Checking…" : "Submit Answer"}</button> : <div className="mt-5 space-y-3" aria-live="polite">
          <div className={result.is_correct ? "rounded-xl border border-green-200 bg-green-50 p-4 text-green-800" : "rounded-xl border border-red-200 bg-red-50 p-4 text-red-800"}><p className="font-semibold">{result.is_correct ? "✓ Correct answer!" : "✕ Not quite — review the correct answer."}</p>{!result.is_correct && <p className="mt-2 text-sm"><strong>Correct answer:</strong> {result.correct_answer}</p>}</div>
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-6 text-green-800"><p className="font-semibold">Explanation</p><p className="mt-1">{result.explanation}</p></div>
          <button onClick={() => setPracticeIndex((index) => index + 1)} className="inline-flex items-center justify-center rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800">{practiceIndex + 1 < activities.length ? "Next Question" : "Finish Practice"}</button>
        </div>}
      </div>;
    }
    if (!activities.length) return <EmptyState message={feedback || "No published activities are available for this topic yet."} />;
    if (section === "flashcards") return <div className="grid gap-4 sm:grid-cols-2">{activities.map((item) => {
      const flipped = revealedCards.includes(item.id);
      return <button key={item.id} type="button" aria-pressed={flipped} onClick={() => setRevealedCards((old) => flipped ? old.filter((id) => id !== item.id) : [...old, item.id])}
        className={`min-h-48 rounded-2xl border p-6 text-left shadow-sm transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 ${flipped ? "border-green-500 bg-green-100 hover:border-green-600 hover:bg-green-200" : "border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50"}`}>
        <span className={`text-xs font-semibold uppercase tracking-wider ${flipped ? "text-green-800" : "text-blue-700"}`}>{flipped ? "Answer" : "Question"} · Tap to flip</span>
        <p className={`mt-5 text-lg font-semibold leading-7 ${flipped ? "text-green-950" : "text-slate-900"}`}>{String(flipped ? item.answer ?? "" : item.question ?? "")}</p>
      </button>;
    })}</div>;
    return <div className="space-y-4">{activities.map((item) => <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><h3 className="font-semibold text-slate-900">{String(item.title ?? item.question ?? "Activity")}</h3><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{String(item.instructions ?? item.problem_statement ?? item.description ?? "")}</p>{section === "challenge" && <textarea aria-label="Challenge answer" value={answer[item.id] ?? String(item.starter_code ?? "")} onChange={(event) => setAnswer((old) => ({ ...old, [item.id]: event.target.value }))} className="mt-4 min-h-36 w-full rounded-xl border border-slate-200 p-3 font-mono text-sm" />}{section === "games" && <div className="mt-4 rounded-lg bg-violet-50 p-3 text-sm text-violet-800">Game type: {String(item.game_type ?? "Interactive activity")}</div>}</article>)}</div>;
  }

  const sidebar = <aside className="flex h-full w-full flex-col border-r border-slate-200 bg-white lg:w-[300px] lg:shrink-0">
    <div className="flex h-[72px] items-center gap-3 border-b border-slate-100 px-5"><span className="rounded-xl bg-blue-700 p-2 text-white"><BookOpen size={21} /></span><div><p className="text-sm font-semibold text-slate-900">Python Learning</p><p className="text-xs text-slate-500">Your course workspace</p></div><button onClick={() => setMobileNav(false)} className="ml-auto rounded-lg p-2 text-slate-500 lg:hidden" aria-label="Close navigation"><X size={18} /></button></div>
    <div className="flex-1 overflow-y-auto p-4"><button onClick={() => router.push("/student/dashboard")} className="mb-4 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"><ArrowLeft size={16} />All learning areas</button>
      <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Python chapters</p>
      {!course?.chapters.length && <p className="px-2 py-4 text-sm text-slate-500">No published Python chapters found.</p>}
      <div className="mt-3 space-y-2">{course?.chapters.map((item) => <div key={item.id}><button onClick={() => { setChapterId(item.id); setTopicId(item.topics[0]?.id ?? null); setSection("learn"); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-800 hover:bg-slate-50"><ChevronDown size={15} className={chapterId === item.id ? "" : "-rotate-90"} /><span className="min-w-0 flex-1">{item.chapter_number}. {item.title}</span></button>{chapterId === item.id && <div className="ml-4 space-y-1 border-l border-slate-200 pl-3">{item.topics.map((entry) => <button key={entry.id} onClick={() => chooseTopic(item.id, entry.id)} className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${topicId === entry.id ? "bg-blue-50 font-semibold text-blue-800" : "text-slate-600 hover:bg-slate-50"}`}>{entry.title}</button>)}</div>}</div>)}</div>
    </div>
    <div className="border-t border-slate-100 p-4"><p className="truncate text-sm font-medium text-slate-800">{dashboard?.student.first_name || dashboard?.student.username || "Student"}</p><p className="mt-1 text-xs text-slate-500">{dashboard?.grade ? `Grade ${dashboard.grade}` : "Student account"}</p></div>
  </aside>;

  if (loading) return <div className="flex min-h-screen items-center justify-center gap-3 text-sm text-slate-500"><LoaderCircle className="animate-spin" />Loading Python course…</div>;
  if (error) return <main className="mx-auto max-w-xl p-8"><div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div><button onClick={() => router.push("/student/dashboard")} className="mt-4 text-sm font-semibold text-blue-700">Back to dashboard</button></main>;

  if (embedded) {
    return <main className="mx-auto max-w-6xl p-4 sm:p-7">
      <div className="mb-6">
        <p className="text-sm font-medium text-blue-700">{course?.difficulty || "Beginner"} · Grade {dashboard?.grade ?? ""}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{course?.title || "Python Basics"}</h1>
        <p className="mt-2 text-base text-slate-600">{course?.description || "Learn Python step by step, chapter by chapter."}</p>
      </div>

      {chapter && <div className="mb-5 flex flex-wrap gap-2">
        {chapter.topics.map((item) => <button key={item.id} onClick={() => chooseTopic(chapter.id, item.id)} className={`rounded-full px-3 py-1.5 text-sm ${topicId === item.id ? "bg-blue-700 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>{item.title}</button>)}
      </div>}
      <div className="mb-6 grid grid-cols-3 gap-2 sm:grid-cols-6">{sections.map(({ key, label, icon: Icon }) => <button key={key} onClick={() => { setSection(key); setFeedback(""); }} className={`flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border px-2 py-3 text-xs font-semibold ${section === key ? "border-blue-200 bg-blue-50 text-blue-800 shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50/50"}`}><Icon size={19} />{label}</button>)}</div>
      <div className="mb-4"><h2 className="text-lg font-semibold text-slate-900">{sections.find((item) => item.key === section)?.label}</h2><p className="mt-1 text-sm text-slate-500">{topic?.title} · {sections.find((item) => item.key === section)?.helper}</p></div>
      {section === "learn" ? renderLearn() : renderActivities()}
      {feedback && <p role="status" className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">{feedback}</p>}
    </main>;
  }

  return <div className="min-h-screen bg-slate-50 lg:flex">
    <div className="hidden lg:block">{sidebar}</div>
    {mobileNav && <div className="fixed inset-0 z-50 flex lg:hidden"><button onClick={() => setMobileNav(false)} aria-label="Close navigation" className="absolute inset-0 bg-slate-950/40" /><div className="relative z-10 h-full max-w-[88vw]">{sidebar}</div></div>}
    <div className="min-w-0 flex-1"><header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7"><div className="flex min-w-0 items-center gap-3"><button onClick={() => setMobileNav(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open chapters"><Menu size={19} /></button><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-900">{course?.title || "Python"}</p><p className="truncate text-xs text-slate-500">{chapter?.title || "Select a chapter"}{topic ? ` · ${topic.title}` : ""}</p></div></div><span className="hidden rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-800 sm:block">{dashboard?.grade ? `Grade ${dashboard.grade}` : "Student"}</span></header>
      <main className="mx-auto max-w-5xl p-4 sm:p-7"><div className="mb-6"><p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Python course</p><h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{topic?.title || "Choose a topic"}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{topic?.description || course?.description || "Choose a chapter and topic from the left navigation."}</p></div>
        <div className="mb-6 grid grid-cols-3 gap-2 sm:grid-cols-6">{sections.map(({ key, label, icon: Icon }) => <button key={key} onClick={() => { setSection(key); setFeedback(""); }} className={`flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border px-2 py-3 text-xs font-semibold transition ${section === key ? "border-blue-200 bg-blue-50 text-blue-800 shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50/50"}`}><Icon size={19} />{label}</button>)}</div>
        <div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="text-lg font-semibold text-slate-900">{sections.find((item) => item.key === section)?.label}</h2><p className="mt-1 text-sm text-slate-500">{sections.find((item) => item.key === section)?.helper}</p></div>{section !== "learn" && <span className="hidden items-center gap-1 text-xs text-slate-400 sm:flex"><CheckCircle2 size={14} />Published activities</span>}</div>
        {section === "learn" ? renderLearn() : renderActivities()}
        {feedback && <p role="status" className="mt-4 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">{feedback}</p>}
      </main>
    </div>
  </div>;
}

function EmptyState({ message }: { message: string }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center"><BookOpen className="mx-auto text-slate-300" size={30} /><p className="mt-3 text-sm text-slate-500">{message}</p></div>;
}
