"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, BookOpen, ClipboardCheck, RefreshCw, Users } from "lucide-react";
import api from "@/services/api";
import ParentShell from "@/components/parent/ParentShell";

type Child = {
  student_id: number; name: string; username: string; relationship: string;
  school: string; class_name: string; section: string; academic_session: string;
  total_attempts: number; completed_attempts: number; average_percentage: number;
};
type RecentActivity = {
  student_name: string; game_title: string; score: number; max_score: number;
  percentage: number; completed_at: string | null;
};
type Dashboard = {
  parent: { name: string; username: string };
  summary: { children: number; total_attempts: number; completed_attempts: number };
  children: Child[];
  recent_activity: RecentActivity[];
};

export default function ParentDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true); setError("");
    try {
      const token = sessionStorage.getItem("access_token");
      if (!token) { router.replace("/login"); return; }
      const me = await api.get("/auth/me/");
      if (me.data.role !== "PARENT") {
        setError("This account is not authorised for the parent workspace. Please sign in with a parent account.");
        return;
      }
      const response = await api.get<Dashboard>("/schools/parent-dashboard/");
      setData(response.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Unable to load the parent dashboard. Please try again.");
    } finally { setLoading(false); }
  }

  useEffect(() => { void loadDashboard(); }, []);

  return (
    <ParentShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">Parent workspace</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">Welcome, {data?.parent.name || "Parent"}</h2>
            <p className="mt-1 text-sm text-slate-500">Monitor your child's learning progress and completed activities.</p>
          </div>
          <button onClick={() => void loadDashboard()} className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><RefreshCw size={15}/>Refresh</button>
        </div>
        {loading && <div className="rounded-xl border bg-white p-8 text-center text-sm text-slate-500">Loading parent dashboard…</div>}
        {error && !loading && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
        {data && !loading && <>
          <section className="grid gap-4 sm:grid-cols-3">
            <SummaryCard icon={<Users size={20}/>} label="Linked children" value={data.summary.children}/>
            <SummaryCard icon={<Activity size={20}/>} label="Total attempts" value={data.summary.total_attempts}/>
            <SummaryCard icon={<ClipboardCheck size={20}/>} label="Completed activities" value={data.summary.completed_attempts}/>
          </section>
          <section id="children" className="scroll-mt-24 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-4"><h2 className="font-semibold text-slate-900">My children</h2><p className="mt-1 text-sm text-slate-500">Only children formally linked to your parent account are displayed.</p></div>
            {data.children.length === 0 ? <Empty text="No children are linked to this account yet. Please contact the school administrator."/> :
              <div className="overflow-x-auto"><table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Child</th><th className="px-4 py-3">School</th><th className="px-4 py-3">Class / Section</th><th className="px-4 py-3">Session</th><th className="px-4 py-3">Completed</th><th className="px-4 py-3">Average</th></tr></thead>
                <tbody>{data.children.map(child => <tr key={child.student_id} className="border-t border-slate-100">
                  <td className="px-4 py-3"><p className="font-medium text-slate-900">{child.name}</p><p className="text-xs text-slate-500">{child.relationship.toLowerCase()}</p></td>
                  <td className="px-4 py-3">{child.school}</td><td className="px-4 py-3">{child.class_name}{child.section ? ` / ${child.section}` : ""}</td><td className="px-4 py-3">{child.academic_session || "—"}</td><td className="px-4 py-3">{child.completed_attempts} / {child.total_attempts}</td><td className="px-4 py-3 font-semibold">{child.average_percentage.toFixed(1)}%</td>
                </tr>)}</tbody>
              </table></div>}
          </section>
          <section id="activity" className="scroll-mt-24 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-4"><div className="flex items-center gap-2"><Activity size={18} className="text-indigo-700"/><h2 className="font-semibold text-slate-900">Recent learning activity</h2></div><p className="mt-1 text-sm text-slate-500">Latest completed games and exercises for linked children.</p></div>
            {data.recent_activity.length === 0 ? <Empty text="No completed learning activities are available yet."/> :
              <div className="divide-y divide-slate-100">{data.recent_activity.map((item, index) => <div key={index} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div><p className="font-medium text-slate-900">{item.game_title}</p><p className="text-xs text-slate-500">{item.student_name} · {item.completed_at ? new Date(item.completed_at).toLocaleString() : "Completion date unavailable"}</p></div>
                <div className="text-sm font-semibold text-slate-700">{item.score}/{item.max_score} · {item.percentage.toFixed(1)}%</div>
              </div>)}</div>}
          </section>
          <section id="reports" className="scroll-mt-24 rounded-xl border border-indigo-100 bg-indigo-50/60 p-5">
            <div className="flex items-start gap-3"><BookOpen className="mt-0.5 text-indigo-700" size={20}/><div><h2 className="font-semibold text-slate-900">Learning reports</h2><p className="mt-1 text-sm text-slate-600">This first version reports completed game attempts and average scores. Attendance, homework, teacher comments and downloadable reports can be added in a later phase.</p></div></div>
          </section>
        </>}
      </div>
    </ParentShell>
  );
}

function SummaryCard({icon,label,value}:{icon:React.ReactNode;label:string;value:number}) {
  return <article className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between"><span className="text-sm text-slate-500">{label}</span><span className="rounded-lg bg-indigo-50 p-2 text-indigo-700">{icon}</span></div><p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">{value}</p></article>;
}
function Empty({text}:{text:string}) { return <p className="px-5 py-10 text-center text-sm text-slate-500">{text}</p>; }
