"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, Building2, CheckCircle2, CircleHelp, GraduationCap, LibraryBig, Users } from "lucide-react";
import Link from "next/link";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import api from "@/services/api";
import SuperAdminShell from "@/components/super-admin/SuperAdminShell";

type School = {
  id: number;
  school_id: string;
  name: string;
  city: string;
  state: string;
  status: string;
  created_at: string;
};

type SchoolsResponse = { data: School[] };
type Course = { id: number; title: string; published: boolean; target_grade: string; difficulty: string };
const SUPER_ADMIN_ROLES = ["SUPER_ADMIN"];

function DashboardContent() {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [schoolError, setSchoolError] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseLoading, setCourseLoading] = useState(true);
  const [courseError, setCourseError] = useState("");

  useEffect(() => {
    let active = true;
    api.get<SchoolsResponse>("/schools/")
      .then(({ data }) => {
        if (active) setSchools(Array.isArray(data.data) ? data.data : []);
      })
      .catch(() => {
        if (active) setSchoolError("School data could not be loaded. Please try again later.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    api.get("/learning/courses/")
      .then(({ data }) => {
        const values = Array.isArray(data) ? data : Array.isArray(data?.results) ? data.results : Array.isArray(data?.data) ? data.data : [];
        if (active) setCourses(values);
      })
      .catch(() => { if (active) setCourseError("Course data could not be loaded."); })
      .finally(() => { if (active) setCourseLoading(false); });
    return () => { active = false; };
  }, []);

  const approvedCount = useMemo(() => schools.filter((school) => school.status === "APPROVED").length, [schools]);
  const recentSchools = useMemo(() => [...schools].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, 5), [schools]);
  const publishedCourses = useMemo(() => courses.filter((course) => course.published), [courses]);

  const metrics = [
    { label: "Total schools", value: loading ? "…" : schoolError ? "—" : String(schools.length), icon: Building2, note: "Registered on the platform", available: !schoolError },
    { label: "Approved schools", value: loading ? "…" : schoolError ? "—" : String(approvedCount), icon: CheckCircle2, note: "Approved for platform access", available: !schoolError },
    { label: "Courses", value: courseLoading ? "…" : courseError ? "—" : String(courses.length), icon: BookOpen, note: "In the learning content library", available: !courseError },
    { label: "Published courses", value: courseLoading ? "…" : courseError ? "—" : String(publishedCourses.length), icon: LibraryBig, note: "Visible to eligible students", available: !courseError },
    { label: "Books", value: "—", icon: BookOpen, note: "Book reporting is not connected", available: false },
    { label: "Questions", value: "—", icon: CircleHelp, note: "Question bank reporting is not connected", available: false },
    { label: "Students", value: "—", icon: GraduationCap, note: "Platform user reporting is not connected", available: false },
    { label: "Teachers", value: "—", icon: Users, note: "Platform user reporting is not connected", available: false },
  ];

  return (
    <SuperAdminShell title="Platform overview" subtitle="A live view of schools and learning resources across the platform.">
      <div className="mb-7 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div><h2 className="text-xl font-semibold tracking-tight text-slate-900">Overview</h2><p className="mt-1 text-sm text-slate-500">Summary based on currently connected platform data.</p></div>
        <p className="text-xs text-slate-400">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
      </div>

      <section aria-label="Platform statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon, note, available }) => (
          <article key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-100/70">
            <div className="flex items-start justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className={`rounded-lg p-2 ${available ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-500"}`}><Icon size={18} /></span></div>
            <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">{note}</p>
          </article>
        ))}
      </section>

      <section className="mt-7 grid gap-5 xl:grid-cols-[1.35fr_0.85fr]">
        <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-100/70">
          <div className="border-b border-slate-100 px-5 py-4"><h2 className="font-semibold text-slate-900">Recently registered schools</h2><p className="mt-1 text-sm text-slate-500">Latest school records from the platform.</p></div>
          {loading ? <div className="space-y-4 p-5" aria-label="Loading schools">{[1, 2, 3].map((row) => <div key={row} className="h-11 animate-pulse rounded-lg bg-slate-100" />)}</div> : schoolError ? <div role="alert" className="m-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{schoolError}</div> : recentSchools.length === 0 ? <div className="px-5 py-12 text-center"><Building2 className="mx-auto text-slate-300" size={28} /><p className="mt-3 text-sm font-medium text-slate-700">No schools registered yet</p><p className="mt-1 text-sm text-slate-500">Registered schools will appear here.</p></div> : (
            <div className="overflow-x-auto"><table><thead><tr><th className="text-left">School</th><th className="text-left">Location</th><th className="text-left">Status</th><th className="text-left">Registered</th></tr></thead><tbody>{recentSchools.map((school) => <tr key={school.id}><td><p className="font-medium text-slate-800">{school.name}</p><p className="mt-0.5 text-xs text-slate-400">{school.school_id}</p></td><td>{[school.city, school.state].filter(Boolean).join(", ") || "—"}</td><td><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${school.status === "APPROVED" ? "bg-emerald-50 text-emerald-700" : school.status === "REJECTED" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}>{school.status.replaceAll("_", " ")}</span></td><td>{school.created_at ? new Date(school.created_at).toLocaleDateString() : "—"}</td></tr>)}</tbody></table></div>
          )}
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-100/70">
          <div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold text-slate-900">Course publication</h2><p className="mt-1 text-sm text-slate-500">{courseError ? courseError : `${publishedCourses.length} of ${courses.length} courses published`}</p></div><Link href="/super-admin/content" className="shrink-0 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800">Manage content</Link></div>
          {courseLoading ? <div className="mt-5 space-y-3">{[0, 1, 2].map((row) => <div key={row} className="h-10 animate-pulse rounded-lg bg-slate-100" />)}</div> : courses.length === 0 ? <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-9 text-center"><LibraryBig className="mx-auto text-slate-400" size={25} /><p className="mt-3 text-sm font-medium text-slate-700">No courses created yet</p><p className="mt-1 text-xs text-slate-500">Create a course in Learning Content to begin building the library.</p></div> : <ul className="mt-4 divide-y divide-slate-100">{courses.slice(0, 5).map((course) => <li key={course.id} className="flex items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="truncate text-sm font-medium text-slate-800">{course.title}</p><p className="mt-0.5 text-xs text-slate-500">{course.target_grade ? `Grade ${course.target_grade}` : "All grades"}{course.difficulty ? ` · ${course.difficulty}` : ""}</p></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-medium ${course.published ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{course.published ? "Published" : "Draft"}</span></li>)}</ul>}
        </article>
      </section>
    </SuperAdminShell>
  );
}

export default function SuperAdminDashboardPage() {
  return <ProtectedRoute allowedRoles={SUPER_ADMIN_ROLES} loginPath="/super-admin/login"><DashboardContent /></ProtectedRoute>;
}
