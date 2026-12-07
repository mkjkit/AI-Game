"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { BookOpen, Brain, ChevronDown, ChevronRight, Code2, GraduationCap, LogOut, Menu, X } from "lucide-react";
import { useRouter } from "next/navigation";
import api from "@/services/api";
import PythonLearningWorkspace from "@/components/student/PythonLearningWorkspace";
import HTMLLearningWorkspace from "@/components/student/HTMLLearningWorkspace";
import JavaScriptLearningWorkspace from "@/components/student/JavaScriptLearningWorkspace";
import FullStackLearningWorkspace from "@/components/student/FullStackLearningWorkspace";
import DatabaseTopicActivities from "@/components/student/DatabaseTopicActivities";
import DatabaseGameCatalogue from "@/components/student/DatabaseGameCatalogue";
import DatabaseLearningWorkspace from "@/components/student/DatabaseLearningWorkspace";
import ComputationalThinkingWorkspace from "@/components/student/ComputationalThinkingWorkspace";

type Material = { id: number; title: string; material_type: string; content: unknown; code: string; configuration: Record<string, unknown>; difficulty: string; order: number };
type Topic = { id: number; title: string; description: string; order: number; materials: Material[] };
type Chapter = { id: number; title: string; chapter_number: number; description: string; order: number; topics: Topic[] };
type Course = { id: number; title: string; description: string; target_grade: string; difficulty: string; chapters: Chapter[] };
type LearningArea = { id: number; name: string; icon: string; description: string; courses: Course[] };
type DashboardData = { student: { first_name: string; last_name: string; username: string }; grade: number | null; school: string | null; areas: LearningArea[] };

function materialText(value: unknown) {
  if (typeof value === "string") return value;
  if (value === null || value === undefined) return "";
  return JSON.stringify(value, null, 2);
}

function StudentMaterial({ material }: { material: Material }) {
  const text = materialText(material.content);
  const kind = material.material_type;
  const code = material.code || ((kind === "code_example" || kind === "syntax" || kind === "expected_output") ? text : "");
  const isCode = Boolean(code);
  const isUrl = /^(https?:\/\/)/i.test(text.trim());

  return <article className={`rounded-xl border p-5 ${kind === "note" ? "border-amber-200 bg-amber-50" : "border-slate-200 bg-white"}`}>
    <div className="flex items-center justify-between gap-2"><p className="text-xs font-semibold uppercase tracking-wide text-blue-700">{kind.replaceAll("_", " ")}</p>{material.difficulty && <span className="text-[10px] text-slate-400">{material.difficulty}</span>}</div>
    <h3 className="mt-1 font-semibold text-slate-900">{material.title}</h3>
    {kind === "image" && isUrl ? <Image src={text} alt={material.title} width={960} height={540} unoptimized className="mt-4 max-h-80 rounded-lg object-contain" /> : null}
    {kind === "video" && isUrl ? <a href={text} target="_blank" rel="noreferrer" className="mt-3 inline-flex text-sm font-medium text-blue-700 underline">Open video</a> : null}
    {text && !(kind === "image" && isUrl) && !(kind === "video" && isUrl) && (material.code ? <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{text}</p> : !isCode && !isUrl ? <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{text}</p> : isUrl ? <a href={text} target="_blank" rel="noreferrer" className="mt-3 inline-block break-all text-sm text-blue-700 underline">{text}</a> : null)}
    {isCode && code && <pre className="mt-4 overflow-x-auto rounded-lg bg-slate-950 p-4 text-sm leading-6 text-emerald-100"><code>{code}</code></pre>}
  </article>;
}

export default function StudentLearningDashboard() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [pythonWorkspaceOpen, setPythonWorkspaceOpen] = useState(false);
  const [selectedPythonChapterId, setSelectedPythonChapterId] = useState<number | null>(null);
  const [pythonChaptersExpanded, setPythonChaptersExpanded] = useState(false);
  const [htmlWorkspaceOpen, setHtmlWorkspaceOpen] = useState(false);
  const [selectedHtmlChapterId, setSelectedHtmlChapterId] = useState<number | null>(null);
  const [htmlChaptersExpanded, setHtmlChaptersExpanded] = useState(false);
  const [jsWorkspaceOpen, setJsWorkspaceOpen] = useState(false);
  const [selectedJsChapterId, setSelectedJsChapterId] = useState<number | null>(null);
  const [jsChaptersExpanded, setJsChaptersExpanded] = useState(false);
  const [fullStackWorkspaceOpen, setFullStackWorkspaceOpen] = useState(false);
  const [buildApplicationsOpen, setBuildApplicationsOpen] = useState(false);
  const [computationalThinkingOpen, setComputationalThinkingOpen] = useState(false);
  const [computationalThinkingChaptersExpanded, setComputationalThinkingChaptersExpanded] = useState(false);
  const [selectedComputationalThinkingChapter, setSelectedComputationalThinkingChapter] = useState(1);
  const [databaseChaptersExpanded, setDatabaseChaptersExpanded] = useState(false);
  const [selectedDatabaseChapterId, setSelectedDatabaseChapterId] = useState<number | null>(null);
  const [selectedFullStackChapterId, setSelectedFullStackChapterId] = useState<number | null>(null);
  const [fullStackChaptersExpanded, setFullStackChaptersExpanded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api.get<DashboardData>("/learning/student-dashboard/")
      .then(({ data: response }) => {
        if (!active) return;
        setData(response);
        const allCourses = response.areas.flatMap((area) => area.courses);
        const pythonCourses = allCourses.filter((course) => course.title.toLowerCase().includes("python"));
        const canonicalPython = pythonCourses.sort((left, right) => right.chapters.length - left.chapters.length)[0];
        const firstCourse = canonicalPython || allCourses[0];
        setSelectedCourseId(firstCourse?.id ?? null);
        setPythonWorkspaceOpen(Boolean(canonicalPython));
        setSelectedPythonChapterId(canonicalPython?.chapters[0]?.id ?? null);
        setPythonChaptersExpanded(false);
        const htmlCourse = allCourses.find((course) => course.title.toLowerCase().includes("html"));
        setSelectedHtmlChapterId(htmlCourse?.chapters[0]?.id ?? null);
        const jsCourse = allCourses.find((course) => course.title.toLowerCase().includes("javascript"));
        setSelectedJsChapterId(jsCourse?.chapters[0]?.id ?? null);
        const fullStackCourse = allCourses.find((course) => course.title.toLowerCase() === "full stack");
        setSelectedFullStackChapterId(fullStackCourse?.chapters[0]?.id ?? null);
        const databaseCourse = allCourses.find((course) => course.title.toLowerCase() === "database basics");
        setDatabaseChaptersExpanded(false);
        setSelectedDatabaseChapterId(databaseCourse?.chapters[0]?.id ?? null);
      })
      .catch(() => { if (active) setError("Your learning content could not be loaded. Please try again."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const selectedCourse = useMemo(() => data?.areas.flatMap((area) => area.courses).find((course) => course.id === selectedCourseId) || null, [data, selectedCourseId]);
  const visibleCourses = useMemo(() => {
    const all = data?.areas.flatMap((area) => area.courses) || [];
    const pythonCourses = all.filter((course) => course.title.toLowerCase().includes("python"));
    const canonicalPython = [...pythonCourses].sort((left, right) => right.chapters.length - left.chapters.length)[0];
    return [...all.filter((course) => !course.title.toLowerCase().includes("python")), ...(canonicalPython ? [canonicalPython] : [])];
  }, [data]);
  const courseCount = visibleCourses.length;
  const fullName = [data?.student.first_name, data?.student.last_name].filter(Boolean).join(" ") || data?.student.username || "Student";

  function selectCourse(course: Course) {
    setSelectedCourseId(course.id);
    const isPython = course.title.toLowerCase().includes("python");
    const isHtml = course.title.toLowerCase().includes("html");
    const isJavaScript = course.title.toLowerCase().includes("javascript");
    const isFullStack = course.title.toLowerCase() === "full stack";
    const isDatabase = course.title.toLowerCase() === "database basics";
    setBuildApplicationsOpen(false);
    setComputationalThinkingOpen(false);
    setPythonWorkspaceOpen(isPython);
    setHtmlWorkspaceOpen(isHtml);
    setJsWorkspaceOpen(isJavaScript);
    setFullStackWorkspaceOpen(isFullStack);
    if (isDatabase) {
      setDatabaseChaptersExpanded((expanded) => !expanded);
      setSelectedDatabaseChapterId(course.chapters[0]?.id ?? null);
    } else {
      setDatabaseChaptersExpanded(false);
    }
    if (isPython) {
      setPythonChaptersExpanded((expanded) => !expanded);
      setSelectedPythonChapterId(course.chapters[0]?.id ?? null);
    }
    if (isHtml) {
      setHtmlChaptersExpanded((expanded) => !expanded);
      setSelectedHtmlChapterId(course.chapters[0]?.id ?? null);
    }
    if (isJavaScript) {
      setJsChaptersExpanded((expanded) => !expanded);
      setSelectedJsChapterId(course.chapters[0]?.id ?? null);
    }
    if (isFullStack) {
      setFullStackChaptersExpanded((expanded) => !expanded);
      setSelectedFullStackChapterId(course.chapters[0]?.id ?? null);
    }
    setSidebarOpen(false);
  }

  function openComputationalThinkingChapter(chapterNumber: number) {
    setSelectedCourseId(null);
    setComputationalThinkingOpen(true);
    setComputationalThinkingChaptersExpanded(true);
    setSelectedComputationalThinkingChapter(chapterNumber);
    setBuildApplicationsOpen(false);
    setPythonWorkspaceOpen(false);
    setHtmlWorkspaceOpen(false);
    setJsWorkspaceOpen(false);
    setFullStackWorkspaceOpen(false);
    setDatabaseChaptersExpanded(false);
    setSidebarOpen(false);
  }

  function logout() {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("refresh_token");
    router.replace("/login");
  }

  const sidebar = <aside className="flex h-full w-full flex-col border-r border-slate-200 bg-white lg:w-[300px] lg:shrink-0">
    <div className="flex h-[72px] items-center gap-3 border-b border-slate-100 px-5"><span className="rounded-xl bg-blue-700 p-2 text-white"><GraduationCap size={22} /></span><div><p className="text-sm font-semibold text-slate-900">Learning Platform</p><p className="text-xs text-slate-500">Student learning</p></div><button onClick={() => setSidebarOpen(false)} aria-label="Close learning navigation" className="ml-auto rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"><X size={18} /></button></div>
    <div className="border-b border-slate-100 px-5 py-4"><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Your grade</p><p className="mt-1 text-sm font-semibold text-slate-800">{data?.grade ? `Grade ${data.grade}` : "Grade not assigned"}</p>{data?.school && <p className="mt-0.5 truncate text-xs text-slate-500">{data.school}</p>}</div>
    <nav aria-label="Courses by learning area" className="flex-1 space-y-5 overflow-y-auto p-4"><div className="flex items-center justify-between px-2"><h2 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Courses for your grade</h2><span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">{courseCount}</span></div><div className="space-y-1">{visibleCourses.map((course) => { const isPython = course.title.toLowerCase().includes("python"); const isHtml = course.title.toLowerCase().includes("html"); const isJavaScript = course.title.toLowerCase().includes("javascript"); const isFullStack = course.title.toLowerCase() === "full stack"; const isDatabase = course.title.toLowerCase() === "database basics"; const isSelected = selectedCourseId === course.id; const learningArea = data?.areas.find((area) => area.courses.some((item) => item.id === course.id)); const firstVisibleCourseInArea = learningArea?.courses.find((item) => visibleCourses.some((visible) => visible.id === item.id)); return <section key={course.id}>{firstVisibleCourseInArea?.id === course.id && <h2 className="mb-2 mt-4 flex items-center gap-2 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400"><span>{learningArea?.icon || "📚"}</span>{learningArea?.name}</h2>}<button onClick={() => selectCourse(course)} aria-current={isSelected ? "page" : undefined} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium ${isSelected ? "bg-blue-50 text-blue-800" : "text-slate-700 hover:bg-slate-50"}`}><BookOpen size={16} className="shrink-0" /><span className="min-w-0 flex-1 truncate">{course.title}</span>{isSelected ? <ChevronDown size={15} /> : <ChevronRight size={15} />}</button>{isPython && isSelected && pythonChaptersExpanded && <div className="ml-4 mt-1 space-y-1 border-l border-slate-200 pl-3">{course.chapters.map((chapter) => <button key={chapter.id} onClick={() => { setSelectedCourseId(course.id); setPythonWorkspaceOpen(true); setHtmlWorkspaceOpen(false); setJsWorkspaceOpen(false); setPythonChaptersExpanded(true); setSelectedPythonChapterId(chapter.id); setSidebarOpen(false); }} className={`block w-full rounded-lg px-3 py-2 text-left text-xs leading-5 ${selectedPythonChapterId === chapter.id ? "bg-blue-50 font-semibold text-blue-800" : "text-slate-600 hover:bg-slate-50"}`}>Chapter {chapter.chapter_number}. {chapter.title}</button>)}</div>}{isHtml && isSelected && htmlChaptersExpanded && <div className="ml-4 mt-1 space-y-1 border-l border-slate-200 pl-3">{course.chapters.map((chapter) => <button key={chapter.id} onClick={() => { setSelectedCourseId(course.id); setPythonWorkspaceOpen(false); setHtmlWorkspaceOpen(true); setJsWorkspaceOpen(false); setHtmlChaptersExpanded(true); setSelectedHtmlChapterId(chapter.id); setSidebarOpen(false); }} className={`block w-full rounded-lg px-3 py-2 text-left text-xs leading-5 ${selectedHtmlChapterId === chapter.id ? "bg-blue-50 font-semibold text-blue-800" : "text-slate-600 hover:bg-slate-50"}`}>Chapter {chapter.chapter_number}. {chapter.title}</button>)}</div>}{isJavaScript && isSelected && jsChaptersExpanded && <div className="ml-4 mt-1 space-y-1 border-l border-slate-200 pl-3">{course.chapters.map((chapter) => <button key={chapter.id} onClick={() => { setSelectedCourseId(course.id); setPythonWorkspaceOpen(false); setHtmlWorkspaceOpen(false); setJsWorkspaceOpen(true); setJsChaptersExpanded(true); setSelectedJsChapterId(chapter.id); setSidebarOpen(false); }} className={`block w-full rounded-lg px-3 py-2 text-left text-xs leading-5 ${selectedJsChapterId === chapter.id ? "bg-amber-50 font-semibold text-amber-800" : "text-slate-600 hover:bg-slate-50"}`}>Chapter {chapter.chapter_number}. {chapter.title}</button>)}</div>}{isFullStack && isSelected && fullStackChaptersExpanded && <div className="ml-4 mt-1 space-y-1 border-l border-slate-200 pl-3">{course.chapters.map((chapter) => <button key={chapter.id} onClick={() => { setSelectedCourseId(course.id); setPythonWorkspaceOpen(false); setHtmlWorkspaceOpen(false); setJsWorkspaceOpen(false); setFullStackWorkspaceOpen(true); setFullStackChaptersExpanded(true); setSelectedFullStackChapterId(chapter.id); setSidebarOpen(false); }} className={`block w-full rounded-lg px-3 py-2 text-left text-xs leading-5 ${selectedFullStackChapterId === chapter.id ? "bg-indigo-50 font-semibold text-indigo-800" : "text-slate-600 hover:bg-slate-50"}`}>Chapter {chapter.chapter_number}. {chapter.title}</button>)}</div>}{isDatabase && isSelected && databaseChaptersExpanded && <div className="ml-4 mt-1 space-y-1 border-l border-slate-200 pl-3">{course.chapters.map((chapter) => <button key={chapter.id} onClick={() => { setSelectedCourseId(course.id); setBuildApplicationsOpen(false); setComputationalThinkingOpen(false); setPythonWorkspaceOpen(false); setHtmlWorkspaceOpen(false); setJsWorkspaceOpen(false); setFullStackWorkspaceOpen(false); setDatabaseChaptersExpanded(true); setSelectedDatabaseChapterId(chapter.id); setSidebarOpen(false); }} className={`block w-full rounded-lg px-3 py-2 text-left text-xs leading-5 ${selectedDatabaseChapterId === chapter.id ? "bg-cyan-50 font-semibold text-cyan-800" : "text-slate-600 hover:bg-cyan-50"}`}>Chapter {chapter.chapter_number}. {chapter.title}</button>)}</div>}</section>; })}</div><div className="mt-4 border-t border-slate-100 pt-4 space-y-1"><button onClick={() => { setSelectedCourseId(null); setComputationalThinkingOpen((open) => !open); setComputationalThinkingChaptersExpanded(true); setBuildApplicationsOpen(false); setPythonWorkspaceOpen(false); setHtmlWorkspaceOpen(false); setJsWorkspaceOpen(false); setFullStackWorkspaceOpen(false); setDatabaseChaptersExpanded(false); setSidebarOpen(false); }} aria-current={computationalThinkingOpen ? "page" : undefined} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold ${computationalThinkingOpen ? "bg-indigo-50 text-indigo-800" : "text-slate-700 hover:bg-slate-50"}`}><Brain size={16} /><span>Computational Thinking</span><ChevronDown size={15} className={computationalThinkingOpen ? "ml-auto" : "ml-auto rotate-[-90deg]"} /></button>{computationalThinkingOpen && computationalThinkingChaptersExpanded && <div className="ml-4 mt-1 space-y-3 border-l border-slate-200 pl-3"><div><p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Logic and Reasoning · Module 1</p>{[[1, "Understanding Logic and Logical Statements"], [2, "True, False and Conditional Statements"], [3, "Logical Operators: AND, OR, NOT"], [4, "Logical Puzzles and Deductive Reasoning"], [5, "Number Patterns and Sequences"]].map(([chapterNumber, title]) => <button key={chapterNumber} onClick={() => openComputationalThinkingChapter(Number(chapterNumber))} className={`block w-full rounded-lg px-3 py-2 text-left text-xs leading-5 ${selectedComputationalThinkingChapter === chapterNumber ? "bg-indigo-50 font-semibold text-indigo-800" : "text-slate-600 hover:bg-slate-50"}`}>Chapter {chapterNumber}. {title}</button>)}</div><div><p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Problem Solving Skills · Module 2</p>{[[6, "Decomposition and Abstraction"], [7, "Missing Numbers and Pattern Completion"], [8, "Complex Patterns and Rule Discovery"]].map(([chapterNumber, title]) => <button key={chapterNumber} onClick={() => openComputationalThinkingChapter(Number(chapterNumber))} className={`block w-full rounded-lg px-3 py-2 text-left text-xs leading-5 ${selectedComputationalThinkingChapter === chapterNumber ? "bg-indigo-50 font-semibold text-indigo-800" : "text-slate-600 hover:bg-slate-50"}`}>Chapter {chapterNumber}. {title}</button>)}</div><div><p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-400">Visual and Mixed Reasoning · Module 3</p>{[[9, "Shape, Symbol and Visual Patterns"], [10, "Mixed Pattern Challenges and Problem Solving"]].map(([chapterNumber, title]) => <button key={chapterNumber} onClick={() => openComputationalThinkingChapter(Number(chapterNumber))} className={`block w-full rounded-lg px-3 py-2 text-left text-xs leading-5 ${selectedComputationalThinkingChapter === chapterNumber ? "bg-indigo-50 font-semibold text-indigo-800" : "text-slate-600 hover:bg-slate-50"}`}>Chapter {chapterNumber}. {title}</button>)}</div></div>}<button onClick={() => { setBuildApplicationsOpen(true); setComputationalThinkingOpen(false); setPythonWorkspaceOpen(false); setHtmlWorkspaceOpen(false); setJsWorkspaceOpen(false); setFullStackWorkspaceOpen(false); setDatabaseChaptersExpanded(false); setSelectedCourseId(null); setSidebarOpen(false); }} aria-current={buildApplicationsOpen ? "page" : undefined} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold ${buildApplicationsOpen ? "bg-indigo-50 text-indigo-800" : "text-slate-700 hover:bg-slate-50"}`}><Code2 size={16} /><span>Build Real Applications</span></button></div></nav>
    <div className="border-t border-slate-100 p-4"><div className="mb-3 flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-800">{fullName.charAt(0).toUpperCase()}</span><div className="min-w-0"><p className="truncate text-sm font-medium text-slate-800">{fullName}</p><p className="text-xs text-slate-500">{data?.student.username}</p></div></div><button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700"><LogOut size={16} />Sign out</button></div>
  </aside>;

  return <div className="min-h-screen bg-slate-50 lg:flex">
    <div className="hidden lg:block">{sidebar}</div>
    {sidebarOpen && <div className="fixed inset-0 z-50 flex lg:hidden"><button aria-label="Close navigation" onClick={() => setSidebarOpen(false)} className="absolute inset-0 bg-slate-950/40" /><div className="relative z-10 h-full max-w-[88vw]">{sidebar}</div></div>}
    <div className="min-w-0 flex-1">
      <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7"><div className="flex items-center gap-3"><button onClick={() => setSidebarOpen(true)} aria-label="Open learning navigation" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"><Menu size={20} /></button><div><p className="text-sm font-semibold text-slate-900">{computationalThinkingOpen ? "Computational Thinking" : buildApplicationsOpen ? "Build Real Applications" : selectedCourse?.title || "My learning"}</p><p className="text-xs text-slate-500">{data?.grade ? `Grade ${data.grade} learning path` : "Your learning path"}</p></div></div><div className="hidden items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-800 sm:flex"><GraduationCap size={14} />{data?.grade ? `Grade ${data.grade}` : "Student"}</div></header>
      <main className="mx-auto max-w-5xl p-4 sm:p-7">
        {!loading && computationalThinkingOpen ? <ComputationalThinkingWorkspace selectedChapter={selectedComputationalThinkingChapter} /> : !loading && buildApplicationsOpen ? <FullStackLearningWorkspace projectsOnly /> : !loading && pythonWorkspaceOpen ? <PythonLearningWorkspace embedded selectedChapterId={selectedPythonChapterId} /> : !loading && htmlWorkspaceOpen ? <HTMLLearningWorkspace selectedChapterId={selectedHtmlChapterId} /> : !loading && jsWorkspaceOpen ? <JavaScriptLearningWorkspace selectedChapterId={selectedJsChapterId} /> : !loading && fullStackWorkspaceOpen ? <FullStackLearningWorkspace selectedChapterId={selectedFullStackChapterId} /> : !loading && selectedCourse?.title.toLowerCase() === "database basics" ? <DatabaseLearningWorkspace selectedChapterId={selectedDatabaseChapterId} /> : loading ? <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">Loading your learning path…</div> : error ? <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div> : !data?.grade ? <div className="rounded-xl border border-amber-200 bg-amber-50 p-6"><h1 className="font-semibold text-amber-900">Your grade is not assigned yet</h1><p className="mt-2 text-sm leading-6 text-amber-800">Ask your school administrator to add you to a class. Your grade-based courses will appear here after enrollment.</p></div> : !selectedCourse ? <div className="rounded-xl border border-slate-200 bg-white px-5 py-16 text-center"><Code2 className="mx-auto text-slate-300" size={32} /><h1 className="mt-3 font-semibold text-slate-900">No published courses for Grade {data.grade} yet</h1><p className="mt-1 text-sm text-slate-500">Your learning areas and courses will appear here when your school publishes them.</p></div> : <div className="space-y-7"><div><p className="text-sm font-medium text-blue-700">{selectedCourse.difficulty} · Grade {data.grade}</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{selectedCourse.title}</h1>{selectedCourse.description && <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">{selectedCourse.description}</p>}</div>{selectedCourse.chapters.length ? selectedCourse.chapters.map((chapter) => <section key={chapter.id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"><div className="border-b border-slate-100 pb-4"><p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Chapter {chapter.chapter_number}</p><h2 className="mt-2 text-xl font-semibold text-slate-900">{chapter.title}</h2>{chapter.description && <p className="mt-2 text-sm leading-6 text-slate-500">{chapter.description}</p>}</div><div className="mt-5 space-y-6">{chapter.topics.map((topic, topicIndex) => <article key={topic.id} className="rounded-xl bg-slate-50 p-4 sm:p-5"><div className="flex items-start gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-800">{topicIndex + 1}</span><div><h3 className="font-semibold text-slate-900">{topic.title}</h3>{topic.description && <p className="mt-1 text-sm leading-6 text-slate-600">{topic.description}</p>}</div></div>{topic.materials.length ? <div className="mt-4 grid gap-3">{topic.materials.map((material) => <StudentMaterial key={material.id} material={material} />)}</div> : <p className="ml-10 mt-3 text-xs text-slate-400">Lesson material is being prepared.</p>}{selectedCourse.title.toLowerCase() === "database basics" && <DatabaseTopicActivities topicId={topic.id} />}</article>)}</div>{selectedCourse.title.toLowerCase() === "database basics" && <div className="mt-6"><DatabaseGameCatalogue chapterNumber={chapter.chapter_number} courseId={selectedCourse.id} /></div>}</section>) : <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">Chapters for this course are being prepared.</div>}</div>}
      </main>
    </div>
  </div>;
}
