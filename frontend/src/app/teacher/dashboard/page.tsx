"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Users, ClipboardList, TrendingUp, RefreshCw } from "lucide-react";
import api from "@/services/api";
import TeacherShell from "@/components/teacher/TeacherShell";

type Assignment = {
  assignment_id: number;
  academic_session: string;
  class_name: string;
  grade_level: number;
  section: string;
  subject_name: string;
  student_count: number;
  completed_game_attempts: number;
  average_score: number;
  average_percentage: number;
};
type Student = {
  student_id: number;
  first_name: string;
  last_name: string;
  username: string;
  class_name: string;
  section: string;
  attempt_count: number;
  average_percentage: number;
  best_score: number;
};
type Dashboard = {
  teacher: { first_name: string; last_name: string; username: string };
  summary: { assigned_classes: number; students: number; completed_game_attempts: number };
  assignments: Assignment[];
  students: Student[];
};

export default function TeacherDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const token = typeof window !== "undefined" ? sessionStorage.getItem("access_token") : null;
      if (!token) {
        router.replace("/login");
        return;
      }
      const me = await api.get("/auth/me/");
      if (me.data.role !== "TEACHER") {
        setError("This account is not authorised for the teacher workspace. Please sign in with a teacher account.");
        return;
      }
      const response = await api.get<Dashboard>("/schools/teacher-dashboard/");
      setData(response.data);
    } catch {
      setError("Unable to load your teaching dashboard. Check your account and assigned classes, then try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadDashboard(); }, []);

  const fullName = [data?.teacher.first_name, data?.teacher.last_name].filter(Boolean).join(" ") || data?.teacher.username || "Teacher";

  return (
    <TeacherShell>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">Teacher workspace</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">Welcome, {fullName}</h2>
            <p className="mt-1 text-sm text-slate-500">Your assigned classes and student exercise performance</p>
          </div>
          <button onClick={() => void loadDashboard()} className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <RefreshCw size={15}/> Refresh
          </button>
        </div>
        {loading && <div className="rounded-xl border bg-white p-8 text-center text-sm text-slate-500">Loading teacher dashboard…</div>}
        {error && !loading && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
        {data && !loading && <>
          <section className="grid gap-4 sm:grid-cols-3">
            <SummaryCard icon={<BookOpen size={20}/>} label="Assigned classes" value={data.summary.assigned_classes}/>
            <SummaryCard icon={<Users size={20}/>} label="Students in assigned classes" value={data.summary.students}/>
            <SummaryCard icon={<ClipboardList size={20}/>} label="Completed game attempts" value={data.summary.completed_game_attempts}/>
          </section>

          <section id="my-classes" className="scroll-mt-24 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="font-semibold text-slate-900">My classes and subjects</h2>
              <p className="mt-1 text-sm text-slate-500">Only classes assigned to your teacher account are shown.</p>
            </div>
            {data.assignments.length === 0 ? <Empty text="No active class or subject assignments were found. Please contact your school administrator."/> :
              <div className="overflow-x-auto"><table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>
                  <th className="px-4 py-3">Class</th><th className="px-4 py-3">Section</th><th className="px-4 py-3">Subject</th><th className="px-4 py-3">Session</th><th className="px-4 py-3">Students</th><th className="px-4 py-3">Attempts</th><th className="px-4 py-3">Avg. score</th>
                </tr></thead>
                <tbody>{data.assignments.map((item) => <tr key={item.assignment_id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-900">{item.class_name} <span className="text-slate-400">(Grade {item.grade_level})</span></td>
                  <td className="px-4 py-3">{item.section}</td><td className="px-4 py-3">{item.subject_name}</td><td className="px-4 py-3">{item.academic_session}</td><td className="px-4 py-3">{item.student_count}</td><td className="px-4 py-3">{item.completed_game_attempts}</td><td className="px-4 py-3">{item.average_percentage.toFixed(1)}%</td>
                </tr>)}</tbody>
              </table></div>}
          </section>

          <section id="student-performance" className="scroll-mt-24 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2"><TrendingUp size={18} className="text-blue-700"/><h2 className="font-semibold text-slate-900">Student exercise performance</h2></div>
              <p className="mt-1 text-sm text-slate-500">Completed game attempts across your assigned classes.</p>
            </div>
            {data.students.length === 0 ? <Empty text="No active students are enrolled in your assigned classes yet."/> :
              <div className="overflow-x-auto"><table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>
                  <th className="px-4 py-3">Student</th><th className="px-4 py-3">Class</th><th className="px-4 py-3">Section</th><th className="px-4 py-3">Attempts</th><th className="px-4 py-3">Average score</th><th className="px-4 py-3">Best score</th>
                </tr></thead>
                <tbody>{data.students.map((student) => <tr key={student.student_id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-900">{[student.first_name, student.last_name].filter(Boolean).join(" ") || student.username}</td>
                  <td className="px-4 py-3">{student.class_name}</td><td className="px-4 py-3">{student.section}</td><td className="px-4 py-3">{student.attempt_count}</td><td className="px-4 py-3">{student.average_percentage.toFixed(1)}%</td><td className="px-4 py-3">{student.best_score}</td>
                </tr>)}</tbody>
              </table></div>}
          </section>
        </>}
      </div>
    </TeacherShell>
  );
}

function SummaryCard({icon,label,value}:{icon:React.ReactNode;label:string;value:number}) {
  return <article className="rounded-xl border border-slate-200 bg-white p-5">
    <div className="flex items-center justify-between"><span className="text-sm text-slate-500">{label}</span><span className="rounded-lg bg-blue-50 p-2 text-blue-700">{icon}</span></div>
    <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">{value}</p>
  </article>;
}
function Empty({text}:{text:string}) {
  return <p className="px-5 py-10 text-center text-sm text-slate-500">{text}</p>;
}
