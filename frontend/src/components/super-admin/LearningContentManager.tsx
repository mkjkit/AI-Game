"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Archive, BookOpen, ChevronDown, CirclePlus, Eye, FileText, FolderTree, LoaderCircle, Pencil, Plus, Save, ShieldAlert } from "lucide-react";
import SuperAdminShell from "@/components/super-admin/SuperAdminShell";
import api from "@/services/api";

type Level = "area" | "course" | "chapter" | "topic" | "material";
type Selection = Partial<Record<Level, string>>;
type Node = {
  id: number | string;
  title?: string;
  name?: string;
  description?: string;
  icon?: string;
  order?: number;
  published?: boolean;
  archived?: boolean;
  difficulty?: string;
  target_grade?: string;
  material_type?: string;
  content?: unknown;
  code?: string;
  configuration?: Record<string, unknown>;
  learning_area?: number | string;
  course?: number | string;
  chapter?: number | string;
  topic?: number | string;
  materials?: Node[];
};

const levelLabels: Record<Level, string> = { area: "Learning area", course: "Course", chapter: "Chapter", topic: "Topic", material: "Content block" };
const endpoints: Record<Level, string> = { area: "/learning/areas/", course: "/learning/courses/", chapter: "/learning/chapters/", topic: "/learning/topics/", material: "/learning/materials/" };
const parentFields: Partial<Record<Level, keyof Node>> = { course: "learning_area", chapter: "course", topic: "chapter", material: "topic" };
const parentLevels: Partial<Record<Level, Level>> = { course: "area", chapter: "course", topic: "chapter", material: "topic" };
const materialTypes = [
  { value: "introduction", label: "Introduction" },
  { value: "explanation", label: "Explanation" },
  { value: "math_logic", label: "Mathematics / logic" },
  { value: "syntax_operators", label: "Syntax and operators" },
  { value: "code_example", label: "Code example" },
  { value: "expected_output", label: "Expected output" },
  { value: "diagram_image", label: "Diagram or image" },
  { value: "simulation", label: "Simulation configuration" },
  { value: "practice_question", label: "Practice question" },
  { value: "math_problem", label: "Mathematical problem" },
  { value: "game", label: "Game configuration" },
  { value: "flashcard", label: "Flashcard" },
  { value: "quiz", label: "Quiz configuration" },
  { value: "learning_outcome", label: "Learning outcome" },
  { value: "text", label: "Text explanation" },
  { value: "key_points", label: "Key points" },
  { value: "syntax", label: "Syntax" },
  { value: "image", label: "Image" },
  { value: "table", label: "Table" },
  { value: "video", label: "Video" },
  { value: "note", label: "Important note" },
  { value: "common_mistakes", label: "Common mistakes" },
  { value: "real_life", label: "Real-life applications" },
  { value: "activity", label: "Practice activity" },
];
const names: Record<Level, keyof Node> = { area: "name", course: "title", chapter: "title", topic: "title", material: "title" };

function rowsFrom(data: unknown): Node[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    const response = data as { results?: Node[]; data?: Node[] };
    if (Array.isArray(response.results)) return response.results;
    if (Array.isArray(response.data)) return response.data;
  }
  return [];
}

function apiErrorStatus(error: unknown) {
  if (typeof error !== "object" || error === null || !("response" in error)) return undefined;
  const response = (error as { response?: { status?: number } }).response;
  return response?.status;
}

function apiErrorDetail(error: unknown) {
  if (typeof error !== "object" || error === null || !("response" in error)) return undefined;
  const response = (error as { response?: { data?: { detail?: unknown } } }).response;
  return typeof response?.data?.detail === "string" ? response.data.detail : undefined;
}

function ContentManager() {
  const [items, setItems] = useState<Record<Level, Node[]>>({ area: [], course: [], chapter: [], topic: [], material: [] });
  const [selected, setSelected] = useState<Selection>({});
  const selectedRef = useRef<Selection>({});
  const [activeLevel, setActiveLevel] = useState<Level>("area");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<{ level: Level; item?: Node } | null>(null);
  const [preview, setPreview] = useState<{ chapter: Node; topics: Node[] } | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const saveSelection = useCallback((next: Selection) => {
    selectedRef.current = next;
    setSelected(next);
  }, []);

  const loadChildren = useCallback(async (level: Level, parentId: number | string) => {
    let currentLevel: Level | undefined = level;
    let currentParentId: number | string | undefined = parentId;
    const sequence: Level[] = ["area", "course", "chapter", "topic", "material"];
    while (currentLevel && currentParentId) {
      const levelToLoad: Level = currentLevel as Level;
      const field = parentFields[levelToLoad];
      if (!field) return;
      try {
        const response = await api.get(endpoints[levelToLoad], { params: { [field]: currentParentId } });
        const values = rowsFrom(response.data);
        const selectedItem = values.find((row) => String(row.id) === selectedRef.current[levelToLoad]) || values[0];
        setItems((current) => ({ ...current, [levelToLoad]: values }));
        saveSelection({ ...selectedRef.current, [levelToLoad]: selectedItem ? String(selectedItem.id) : undefined });
        const childIndex: number = sequence.indexOf(levelToLoad) + 1;
        currentLevel = sequence[childIndex];
        currentParentId = selectedItem?.id;
      } catch {
        setItems((current) => ({ ...current, [levelToLoad]: [] }));
        return;
      }
    }
  }, [saveSelection]);

  const load = useCallback(async () => {
    try {
      const response = await api.get(endpoints.area);
      const areas = rowsFrom(response.data);
      setError("");
      setItems({ area: areas, course: [], chapter: [], topic: [], material: [] });
      const selectedArea = areas.find((row) => String(row.id) === selectedRef.current.area) || areas[0];
      saveSelection({ area: selectedArea ? String(selectedArea.id) : undefined });
      if (selectedArea) await loadChildren("course", selectedArea.id);
    } catch (requestError: unknown) {
      setError(apiErrorStatus(requestError) === 404
        ? "The learning-content API route was not found. Confirm that the backend has the learning-content routes enabled."
        : "Learning areas could not be loaded. Check the API connection and try again.");
    } finally { setLoading(false); }
  }, [loadChildren, saveSelection]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  function select(level: Level, item: Node) {
    const sequence: Level[] = ["area", "course", "chapter", "topic", "material"];
    const index = sequence.indexOf(level);
    const next = { ...selected };
    for (const child of sequence.slice(index + 1)) delete next[child];
    next[level] = String(item.id);
    saveSelection(next);
    const child = sequence[index + 1];
    if (child) void loadChildren(child, item.id);
  }

  function parentId(level: Level): string | undefined {
    const parent: Partial<Record<Level, Level>> = { course: "area", chapter: "course", topic: "chapter", material: "topic" };
    const p = parent[level];
    return p ? selected[p] : undefined;
  }

  function openCreate(level: Level) { setEditItem({ level }); setFormOpen(true); }
  function openEdit(level: Level, item: Node) { setEditItem({ level, item }); setFormOpen(true); }

  async function previewChapter(chapter: Node) {
    setPreviewLoading(true);
    setPreview({ chapter, topics: [] });
    try {
      const topicResponse = await api.get(endpoints.topic, { params: { chapter: chapter.id } });
      const topics = await Promise.all(rowsFrom(topicResponse.data).map(async (topic) => {
        const materialResponse = await api.get(endpoints.material, { params: { topic: topic.id } });
        return { ...topic, materials: rowsFrom(materialResponse.data) };
      }));
      setPreview({ chapter, topics });
    } catch {
      setError("Could not load the chapter preview. Check the content API connection.");
      setPreview(null);
    } finally {
      setPreviewLoading(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editItem) return;
    const form = new FormData(event.currentTarget);
    const level = editItem.level;
    const payload: Record<string, unknown> = {
      [names[level]]: String(form.get("title") || "").trim(),
    };
    if (level !== "material") payload.description = String(form.get("description") || "").trim();
    if (level === "area") payload.icon = String(form.get("icon") || "📚");
    if (level === "course") { payload.target_grade = String(form.get("target_grade") || ""); payload.difficulty = String(form.get("difficulty") || "Beginner"); }
    if (level === "material") {
      const configurationText = String(form.get("configuration") || "{}");
      try {
        const configuration: unknown = JSON.parse(configurationText);
        if (!configuration || typeof configuration !== "object" || Array.isArray(configuration)) throw new Error("Configuration must be a JSON object.");
        payload.material_type = String(form.get("material_type") || "text");
        payload.content = String(form.get("content") || "");
        payload.code = String(form.get("code") || "");
        payload.configuration = configuration;
        payload.difficulty = String(form.get("difficulty") || "beginner");
      } catch {
        setError("Configuration must be valid JSON in object form, for example {\"question\": \"What is 2 + 2?\"}.");
        return;
      }
    }
    if (!editItem.item) {
      const field = parentFields[level];
      const id = parentId(level);
      if (field && id) payload[field] = id;
      payload.order = items[level].length;
      payload.published = false;
    }
    setSaving(true);
    try {
      if (editItem.item) await api.patch(`${endpoints[level]}${editItem.item.id}/`, payload);
      else await api.post(endpoints[level], payload);
      setFormOpen(false);
      const parent = parentId(level);
      if (level === "area") await load();
      else if (parent) await loadChildren(level, parent);
    } catch (requestError: unknown) {
      setError(apiErrorStatus(requestError) === 404
        ? "The learning-content API route was not found, so this change was not saved."
        : apiErrorDetail(requestError) || "Could not save this item. Check the form and try again.");
    } finally { setSaving(false); }
  }

  async function updateStatus(level: Level, item: Node, change: "published" | "archived") {
    try {
      await api.patch(`${endpoints[level]}${item.id}/`, { [change]: !item[change] });
      const parent = parentId(level);
      if (level === "area") await load();
      else if (parent) await loadChildren(level, parent);
    } catch {
      setError("The learning-content API route was not found, so this change was not saved.");
    }
  }

  async function reorder(level: Level, item: Node, offset: -1 | 1) {
    const list = items[level];
    const index = list.findIndex((entry) => entry.id === item.id);
    const other = list[index + offset];
    if (!other) return;
    try {
      await Promise.all([
        api.patch(`${endpoints[level]}${item.id}/`, { order: other.order ?? index + offset }),
        api.patch(`${endpoints[level]}${other.id}/`, { order: item.order ?? index }),
      ]);
      const parent = parentId(level);
      if (level === "area") await load();
      else if (parent) await loadChildren(level, parent);
    } catch {
      setError("Could not reorder items. Check that the learning-content API supports ordering.");
    }
  }

  const levels: Level[] = ["area", "course", "chapter", "topic", "material"];

  return (
    <SuperAdminShell title="Learning content" subtitle="Build and publish reusable learning paths for every subject.">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div><Link href="/super-admin/dashboard" className="text-sm font-medium text-blue-700 hover:text-blue-900">← Dashboard</Link><h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">Content library</h2><p className="mt-1 text-sm text-slate-500">Manage learning areas, courses, chapters, topics and optional content blocks.</p></div>
        <button onClick={() => openCreate("area")} className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"><CirclePlus size={17} />New learning area</button>
      </div>

      {error && <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><ShieldAlert className="mt-0.5 shrink-0" size={18} /><div className="flex-1"><p className="font-semibold">Content editor</p><p className="mt-1 leading-5">{error}</p></div><button onClick={() => void load()} className="font-semibold underline underline-offset-2">Retry</button></div>}

      <div role="tablist" aria-label="Learning content levels" className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-white p-2 sm:grid-cols-3 xl:grid-cols-5">
        {levels.map((level) => <button key={level} id={`tab-${level}`} role="tab" aria-selected={activeLevel === level} aria-controls="content-level-panel" onClick={() => setActiveLevel(level)} className={`flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${activeLevel === level ? "bg-blue-700 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}><span>{levelLabels[level]}</span>{level === "area" ? <FolderTree size={16} /> : level === "material" ? <FileText size={16} /> : <BookOpen size={16} />}</button>)}
      </div>

      {loading ? <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-20 text-sm text-slate-500"><LoaderCircle className="animate-spin" size={18} />Loading content library…</div> : (
        <section id="content-level-panel" role="tabpanel" aria-labelledby={`tab-${activeLevel}`} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {(() => {
            const level = activeLevel;
            const parentLevel = parentLevels[level] || "area";
            const hasParent = level === "area" || Boolean(parentId(level));
            const rows = items[level].filter((item) => !item.archived);
            return <>
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h3 className="text-sm font-semibold text-slate-900">{levelLabels[level]}s</h3><p className="mt-0.5 text-xs text-slate-500">{rows.length} {rows.length === 1 ? "item" : "items"}</p></div><button disabled={!hasParent} onClick={() => openCreate(level)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed"><Plus size={14} />Add {levelLabels[level].toLowerCase()}</button></div>
              {!hasParent ? <div className="px-5 py-10 text-center"><p className="text-sm font-medium text-slate-700">Choose a parent first</p><p className="mt-1 text-sm text-slate-500">Select a {levelLabels[parentLevel].toLowerCase()} to view and add {levelLabels[level].toLowerCase()}s.</p><button onClick={() => setActiveLevel(parentLevel)} className="mt-3 text-sm font-semibold text-blue-700 hover:underline">Go to {levelLabels[parentLevel]}</button></div> : rows.length === 0 ? <div className="px-5 py-12 text-center"><p className="text-sm text-slate-500">No {levelLabels[level].toLowerCase()}s yet.</p><button onClick={() => openCreate(level)} className="mt-2 text-sm font-semibold text-blue-700 hover:underline">Add the first {levelLabels[level].toLowerCase()}</button></div> : <ul className="grid gap-3 p-4 sm:grid-cols-2">{rows.map((item, index) => {
                const title = String(item[names[level]] || "Untitled");
                const active = selected[level] === String(item.id);
                return <li key={item.id} className={`rounded-xl border p-4 ${active ? "border-blue-300 bg-blue-50/60" : "border-slate-200"}`}><div className="flex items-start gap-2"><button onClick={() => level !== "material" && select(level, item)} className="flex min-w-0 flex-1 items-start gap-2 text-left"><ChevronDown className={`mt-0.5 shrink-0 text-slate-400 ${active ? "" : "-rotate-90"}`} size={15} /><span className="min-w-0"><span className="block truncate text-sm font-medium text-slate-800">{level === "area" && item.icon ? `${item.icon} ` : ""}{title}</span>{item.description && <span className="mt-1 line-clamp-2 block text-xs text-slate-500">{item.description}</span>}</span></button><span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${item.published ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{item.published ? "Published" : "Draft"}</span></div>{item.target_grade && <p className="ml-6 mt-2 text-xs text-slate-500">Grade {item.target_grade} · {item.difficulty}</p>}<div className="mt-3 flex items-center gap-1 border-t border-slate-100 pt-2">{level === "chapter" && <button onClick={() => void previewChapter(item)} className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50"><Eye size={14} />Preview</button>}<button title="Move up" aria-label={`Move ${title} up`} disabled={index === 0} onClick={() => void reorder(level, item, -1)} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-25">↑</button><button title="Move down" aria-label={`Move ${title} down`} disabled={index === rows.length - 1} onClick={() => void reorder(level, item, 1)} className="rounded p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-25">↓</button><button title="Edit" aria-label={`Edit ${title}`} onClick={() => openEdit(level, item)} className="rounded p-1.5 text-slate-500 hover:bg-slate-100"><Pencil size={14} /></button><button title={item.published ? "Unpublish" : "Publish"} aria-label={`${item.published ? "Unpublish" : "Publish"} ${title}`} onClick={() => void updateStatus(level, item, "published")} className="rounded px-2 py-1 text-[10px] font-semibold text-blue-700 hover:bg-blue-50">{item.published ? "Unpublish" : "Publish"}</button><button title="Archive" aria-label={`Archive ${title}`} onClick={() => void updateStatus(level, item, "archived")} className="rounded p-1.5 text-slate-400 hover:bg-amber-50 hover:text-amber-700"><Archive size={14} /></button></div></li>;
              })}</ul>}
            </>;
          })()}
        </section>
      )}

      <p className="mt-5 text-xs leading-5 text-slate-400">Only published, non-archived content should be shown to teachers and students. Content blocks are optional and can differ by topic.</p>

      {formOpen && editItem && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}><form onSubmit={submit} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-blue-700">{editItem.item ? "Edit" : "Create"} {levelLabels[editItem.level]}</p><h2 className="mt-1 text-xl font-semibold text-slate-900">{editItem.item ? String(editItem.item[names[editItem.level]]) : `New ${levelLabels[editItem.level].toLowerCase()}`}</h2></div><button type="button" onClick={() => setFormOpen(false)} className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100" aria-label="Close">×</button></div>
        <div className="mt-5 space-y-4"><div><label htmlFor="title">{editItem.level === "area" ? "Name" : "Title"}</label><input id="title" name="title" required defaultValue={editItem.item ? String(editItem.item[names[editItem.level]] || "") : ""} placeholder={`Enter ${levelLabels[editItem.level].toLowerCase()} ${editItem.level === "area" ? "name" : "title"}`} /></div>
          {editItem.level === "area" && <div><label htmlFor="icon">Icon or emoji</label><input id="icon" name="icon" maxLength={12} defaultValue={editItem.item?.icon || "📚"} placeholder="📚" /></div>}
          <div><label htmlFor="description">Description</label><textarea id="description" name="description" rows={3} defaultValue={editItem.item?.description || ""} placeholder="A short description" /></div>
          {editItem.level === "course" && <div className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="target_grade">Target grade</label><input id="target_grade" name="target_grade" defaultValue={editItem.item?.target_grade || ""} placeholder="e.g. 6–8" /></div><div><label htmlFor="difficulty">Difficulty</label><select id="difficulty" name="difficulty" defaultValue={editItem.item?.difficulty || "Beginner"}><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div></div>}
          {editItem.level === "material" && <>
            <div><label htmlFor="material_type">Block type</label><select id="material_type" name="material_type" defaultValue={editItem.item?.material_type || "explanation"}>{materialTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}</select></div>
            <div><label htmlFor="difficulty">Difficulty</label><select id="difficulty" name="difficulty" defaultValue={editItem.item?.difficulty || "beginner"}><option value="beginner">Level 1 · Beginner</option><option value="basic">Level 2 · Basic</option><option value="intermediate">Level 3 · Intermediate</option><option value="advanced">Level 4 · Advanced</option></select></div>
            <div><label htmlFor="content">Explanation or block content</label><textarea id="content" name="content" rows={5} defaultValue={typeof editItem.item?.content === "string" ? editItem.item.content : editItem.item?.content ? JSON.stringify(editItem.item.content, null, 2) : ""} placeholder="Write short, student-friendly content for this block." /></div>
            <div><label htmlFor="code">Code example (optional)</label><textarea id="code" name="code" rows={5} defaultValue={editItem.item?.code || ""} className="font-mono text-sm" placeholder={'print("Hello, student!")'} /></div>
            <div><label htmlFor="configuration">Block configuration (JSON)</label><textarea id="configuration" name="configuration" rows={4} defaultValue={JSON.stringify(editItem.item?.configuration || {}, null, 2)} className="font-mono text-xs" placeholder={'{\n  "prompt": "What does print() do?"\n}'} /><p className="mt-1 text-xs text-slate-500">Optional settings for questions, flashcards, simulations, games, and quizzes. This configuration is stored as data, never executed as JavaScript.</p></div>
          </>}
        </div><div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setFormOpen(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancel</button><button disabled={saving} type="submit" className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"><Save size={15} />{saving ? "Saving…" : editItem.item ? "Save changes" : "Save draft"}</button></div></form></div>}

      {preview && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPreview(null); }}><section role="dialog" aria-modal="true" aria-labelledby="chapter-preview-title" className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-slate-50 shadow-xl"><div className="sticky top-0 flex items-start justify-between border-b border-slate-200 bg-white p-5"><div><p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Chapter preview</p><h2 id="chapter-preview-title" className="mt-1 text-xl font-semibold text-slate-900">{preview.chapter.title}</h2><p className="mt-1 text-sm text-slate-500">{preview.chapter.description}</p></div><button onClick={() => setPreview(null)} aria-label="Close preview" className="rounded-lg px-2 py-1 text-slate-500 hover:bg-slate-100">×</button></div><div className="space-y-4 p-5">{previewLoading ? <p className="py-8 text-center text-sm text-slate-500">Loading chapter preview…</p> : preview.topics.length ? preview.topics.map((topic) => <article key={topic.id} className="rounded-xl border border-slate-200 bg-white p-4"><h3 className="font-semibold text-slate-900">{topic.title}</h3>{topic.description && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{topic.description}</p>}<div className="mt-3 space-y-3">{topic.materials?.map((material) => <div key={material.id} className="rounded-lg bg-slate-50 p-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-blue-700">{material.material_type?.replaceAll("_", " ")}</p><p className="mt-1 text-sm font-medium text-slate-800">{material.title}</p>{typeof material.content === "string" ? <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{material.content}</p> : material.content ? <pre className="mt-2 overflow-x-auto text-xs text-slate-600">{JSON.stringify(material.content, null, 2)}</pre> : null}{material.code && <pre className="mt-2 overflow-x-auto rounded-md bg-slate-950 p-3 text-xs leading-5 text-emerald-100"><code>{material.code}</code></pre>}</div>)}</div></article>) : <p className="py-8 text-center text-sm text-slate-500">This chapter has no topics yet.</p>}</div></section></div>}
    </SuperAdminShell>
  );
}

export default function LearningContentManager() {
  return <ContentManager />;
}
