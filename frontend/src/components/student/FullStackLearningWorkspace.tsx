"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, Code2, Gamepad2, Brain, Lightbulb, Sparkles } from "lucide-react";
import api from "@/services/api";

type Material = { id:number; title:string; material_type:string; content:unknown; code:string; difficulty:string; order:number };
type Topic = { id:number; title:string; description:string; materials:Material[] };
type Chapter = { id:number; title:string; chapter_number:number; description:string; topics:Topic[] };
type Dashboard = { areas:{ courses:{ title:string; chapters:Chapter[] }[] }[] };
type Item = { id:number; title?:string; question?:string; question_text?:string; answer?:string; problem_statement?:string; starter_code?:string; options?:unknown[]; hints?:string[]; code_snippet?:string };
type Tab = "learn"|"practice"|"code-lab"|"flashcards"|"games"|"challenge";
const tabs:{id:Tab;label:string;icon:typeof BookOpen;help:string}[]=[
{id:"learn",label:"Learn",icon:BookOpen,help:"Understand full stack concepts through simple explanations and the school library example."},
{id:"practice",label:"Practice",icon:Lightbulb,help:"Answer multiple-choice questions and review your score."},
{id:"code-lab",label:"Code Lab",icon:Code2,help:"Read, edit and compare frontend, backend and database examples."},
{id:"flashcards",label:"Flashcards",icon:Brain,help:"Revise important terms and concepts."},
{id:"games",label:"Games",icon:Gamepad2,help:"Play a quick concept quiz."},
{id:"challenge",label:"My Challenge",icon:Sparkles,help:"Solve a small real-world design or programming task."}
];
function arrayOf<T>(v:unknown):T[]{if(Array.isArray(v))return v as T[];if(v&&typeof v==="object"&&Array.isArray((v as {results?:unknown}).results))return (v as {results:T[]}).results;return [];}
function textOf(v:unknown){return typeof v==="string"?v:v==null?"":JSON.stringify(v,null,2);}
const starterCode = `// Full Stack request journey
// 1. Frontend asks for the books
fetch("/api/books/")
  .then(response => response.json())
  .then(books => console.log(books));

// 2. Backend receives the request
// 3. ORM reads the database
// 4. Backend sends JSON to the frontend
`;

export default function FullStackLearningWorkspace({selectedChapterId=null}:{selectedChapterId?:number|null}){
 const [chapters,setChapters]=useState<Chapter[]>([]);
 const [chapterId,setChapterId]=useState<number|null>(selectedChapterId);
 const [topicId,setTopicId]=useState<number|null>(null);
 const [tab,setTab]=useState<Tab>("learn");
 const [items,setItems]=useState<Item[]>([]);
 const [loading,setLoading]=useState(true);
 const [activityLoading,setActivityLoading]=useState(false);
 const [error,setError]=useState("");
 const [revealed,setRevealed]=useState<number[]>([]);
 const [code,setCode]=useState(starterCode);
 const [answer,setAnswer]=useState<Record<number,string>>({});
 const [results,setResults]=useState<Record<number,{is_correct:boolean;correct_answer:string;explanation:string}>>({});
 const [practiceIndex,setPracticeIndex]=useState(0);
 const [checking,setChecking]=useState(false);
 const chapter=useMemo(()=>chapters.find(c=>c.id===chapterId)??null,[chapters,chapterId]);
 const topic=useMemo(()=>chapter?.topics.find(t=>t.id===topicId)??null,[chapter,topicId]);

 useEffect(()=>{let active=true;api.get<Dashboard>("/learning/student-dashboard/").then(({data})=>{
  const course=data.areas.flatMap(a=>a.courses).find(c=>c.title.toLowerCase()==="full stack");
  if(!active)return;const list=course?.chapters??[];setChapters(list);
  const selected=list.find(c=>c.id===selectedChapterId)??list[0];setChapterId(selected?.id??null);setTopicId(selected?.topics[0]?.id??null);
 }).catch(()=>{if(active)setError("We could not load the Full Stack course. Please try again.");}).finally(()=>{if(active)setLoading(false);});
 return()=>{active=false;};},[]);
 useEffect(()=>{if(selectedChapterId&&chapters.some(c=>c.id===selectedChapterId)){const c=chapters.find(x=>x.id===selectedChapterId);setChapterId(selectedChapterId);setTopicId(c?.topics[0]?.id??null);setTab("learn");}},[selectedChapterId,chapters]);
 useEffect(()=>{if(!topicId||tab==="learn"||tab==="code-lab"){setItems([]);return;}
 const endpoint:Record<Exclude<Tab,"learn"|"code-lab">,string>={practice:"questions",flashcards:"flashcards",games:"questions",challenge:"challenges"};
 let active=true;setActivityLoading(true);
 api.get("/learning/"+endpoint[tab]+"/",{params:{topic:topicId}}).then(({data})=>{if(active){setItems(arrayOf<Item>(data));setPracticeIndex(0);setResults({});setAnswer({});}})
 .catch(()=>{if(active)setItems([]);}).finally(()=>{if(active)setActivityLoading(false);});
 return()=>{active=false;};
 },[topicId,tab]);
 async function submitAnswer(item:Item,value:string){if(!value.trim()||checking||results[item.id])return;setChecking(true);
 try{const r=await api.post("/learning/questions/"+item.id+"/check-answer/",{answer:value});setResults(old=>({...old,[item.id]:r.data}));}
 catch{setResults(old=>({...old,[item.id]:{is_correct:false,correct_answer:"Please try again",explanation:"We could not check this answer. Check your connection."}}));}finally{setChecking(false);}}
 if(loading)return <div className="rounded-2xl border bg-white p-8 text-sm text-slate-500">Loading Full Stack course…</div>;
 if(error)return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}</div>;
 return <main className="mx-auto max-w-6xl p-4 sm:p-7">
  <div className="mb-6"><p className="text-sm font-medium text-indigo-700">Beginner · Full Stack</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Full Stack</h1><p className="mt-2 text-base text-slate-600">Discover how frontend, backend, APIs, databases, ORM and MVC work together to build a complete application.</p><div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm leading-6 text-indigo-950"><strong>Our running example:</strong> A school library application where students search for books and request to borrow them. Each chapter explains another part of how this application works.</div></div>
  {chapter&&<div className="mb-5 flex flex-wrap gap-2">{chapter.topics.map(t=><button key={t.id} onClick={()=>{setTopicId(t.id);setTab("learn");}} className={`rounded-full px-3 py-1.5 text-sm ${topicId===t.id?"bg-indigo-600 text-white":"bg-white text-slate-600 ring-1 ring-slate-200"}`}>{t.title}</button>)}</div>}
  <div className="mb-6 grid grid-cols-3 gap-2 sm:grid-cols-6">{tabs.map(({id,label,icon:Icon})=><button key={id} onClick={()=>setTab(id)} className={`flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border px-2 py-3 text-xs font-semibold ${tab===id?"border-indigo-200 bg-indigo-50 text-indigo-800":"border-slate-200 bg-white text-slate-600 hover:bg-indigo-50"}`}><Icon size={19}/>{label}</button>)}</div>
  <div className="mb-4"><h2 className="text-lg font-semibold text-slate-900">{tabs.find(t=>t.id===tab)?.label}</h2><p className="mt-1 text-sm text-slate-500">{topic?.title?topic.title+" · ":""}{tabs.find(t=>t.id===tab)?.help}</p></div>
  {tab==="learn"&&<div className="space-y-4">{topic?.materials.map(m=>{const body=textOf(m.content);const snippet=m.code||(["code_example","syntax","expected_output"].includes(m.material_type)?body:"");return <article key={m.id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">{m.material_type.replaceAll("_"," ")}</span><h3 className="mt-2 text-lg font-semibold text-slate-900">{m.title}</h3>{body&&<p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{body}</p>}{snippet&&<pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm leading-6 text-emerald-100"><code>{snippet}</code></pre>}</article>;})??<div className="rounded-xl border bg-white p-8 text-sm text-slate-500">Select a chapter to begin.</div>}</div>}
  {tab==="code-lab"&&<section className="rounded-2xl border border-slate-200 bg-white p-5"><h3 className="font-semibold text-slate-900">Full Stack Code Lab</h3><p className="mt-1 text-sm text-slate-500">Use this editor to write and compare example snippets. It is an educational editor; it does not execute server or database code.</p><textarea aria-label="Full Stack code and notes editor" spellCheck={false} value={code} onChange={e=>setCode(e.target.value)} className="mt-4 min-h-[300px] w-full rounded-xl border border-slate-700 bg-slate-950 p-4 font-mono text-sm leading-6 text-emerald-100"/><div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm leading-6 text-indigo-950"><strong>Think like a developer:</strong> Identify which lines belong to the frontend, which work belongs on the backend, and where the database is used. Do not paste passwords or private information into this editor.</div></section>}
  {tab==="practice"&&<div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
{items.length===0?<p className="py-8 text-center text-sm text-slate-500">No published multiple-choice questions are available for this topic yet.</p>:!items[practiceIndex]?<div className="py-8 text-center"><h3 className="text-2xl font-bold text-slate-900">Practice completed</h3><p className="mt-3 text-4xl font-bold text-indigo-700">{Object.values(results).filter(r=>r.is_correct).length}/{items.length}</p><p className="text-sm text-slate-500">Correct answers</p><button onClick={()=>{setPracticeIndex(0);setResults({});setAnswer({});}} className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white">Try Again</button></div>:(()=>{const q=items[practiceIndex];const r=results[q.id];const submittedAnswer=answer[q.id]??"";return <><div className="flex items-center justify-between gap-3"><span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">Question {practiceIndex+1} of {items.length}</span><span className="text-xs font-medium capitalize text-slate-500">Multiple choice</span></div><div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600 transition-all" style={{width:String(((practiceIndex+1)/items.length)*100)+"%"}}/></div><h3 className="mt-6 text-lg font-semibold leading-8 text-slate-900">{q.question_text||q.question||q.title||"Practice question"}</h3>{q.code_snippet&&<pre className="mt-4 overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm leading-6 text-emerald-100"><code>{q.code_snippet}</code></pre>}<fieldset className="mt-6 space-y-3" disabled={Boolean(r)||checking}><legend className="mb-3 text-sm font-semibold text-slate-700">Choose the correct answer</legend>{arrayOf<string>(q.options).map((option,index)=><label key={index} className={"flex cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm transition "+(submittedAnswer===option?"border-indigo-500 bg-indigo-50":"border-slate-200 bg-white hover:border-indigo-300")+(r&&option===r.correct_answer?" border-green-400 bg-green-50":"")}><input type="radio" name={"fullstack-practice-option-"+q.id} value={option} checked={submittedAnswer===option} onChange={()=>setAnswer(old=>({...old,[q.id]:option}))} className="mt-0.5 h-4 w-4 accent-indigo-700"/><span>{String.fromCharCode(65+index)}. {option}</span></label>)}</fieldset>{!r?<button disabled={!submittedAnswer||checking} onClick={()=>void submitAnswer(q,submittedAnswer)} className="mt-4 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{checking?"Checking…":"Submit Answer"}</button>:<div className="mt-5 space-y-3" aria-live="polite"><div className={r.is_correct?"rounded-xl border border-green-200 bg-green-50 p-4 text-green-800":"rounded-xl border border-red-200 bg-red-50 p-4 text-red-800"}><p className="font-semibold">{r.is_correct?"✓ Correct answer!":"✕ Not quite — review the correct answer."}</p>{!r.is_correct&&<p className="mt-2 text-sm"><strong>Correct answer:</strong> {r.correct_answer}</p>}</div><div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm leading-6 text-indigo-900"><p className="font-semibold">Explanation</p><p className="mt-1">{r.explanation}</p></div><button onClick={()=>setPracticeIndex(index=>index+1)} className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white">{practiceIndex+1<items.length?"Next Question":"Finish Practice"}</button></div>}</>;})()}</div>}
  {tab==="flashcards"&&<div className="grid gap-4 sm:grid-cols-2">{items.map(item=>{const flip=revealed.includes(item.id);return <button key={item.id} onClick={()=>setRevealed(old=>flip?old.filter(id=>id!==item.id):[...old,item.id])} className={`min-h-40 rounded-2xl border p-6 text-left ${flip?"border-green-300 bg-green-50":"bg-white hover:border-indigo-300"}`}><span className="text-xs font-semibold uppercase text-indigo-700">{flip?"Answer · Tap to flip":"Question · Tap to flip"}</span><p className="mt-5 font-semibold">{flip?item.answer:item.question}</p></button>;})}</div>}
  {tab==="games"&&<div className="mx-auto max-w-3xl rounded-2xl border bg-white p-6"><div className="flex items-center gap-2 text-indigo-700"><Gamepad2 size={20}/><h3 className="font-semibold">Full Stack Quick Quiz</h3></div><p className="mt-2 text-sm text-slate-600">Use this chapter's practice questions as a quick game. Earn one point for each correct answer.</p><button onClick={()=>{setTab("practice");setPracticeIndex(0);setResults({});setAnswer({});}} className="mt-4 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white">Start game</button></div>}
  {tab==="challenge"&&<div className="space-y-4">{items.map((item,i)=><article key={item.id} className="rounded-xl border bg-white p-5"><p className="text-xs font-semibold uppercase text-indigo-700">Challenge {i+1}</p><h3 className="mt-2 font-semibold">{item.title}</h3><p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{item.problem_statement}</p>{item.starter_code&&<pre className="mt-4 overflow-x-auto rounded-lg bg-slate-950 p-4 text-sm text-emerald-100">{item.starter_code}</pre>}{item.hints?.length? <details className="mt-3 text-sm"><summary className="cursor-pointer text-indigo-700">Show hints</summary><ul className="mt-2 list-disc pl-5">{item.hints.map((h,i)=><li key={i}>{h}</li>)}</ul></details>:null}</article>)}</div>}
  {activityLoading&&<div className="mt-4 rounded-xl border bg-white p-5 text-sm text-slate-500">Loading activities…</div>}
 </main>;
}
