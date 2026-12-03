"use client";

import { useEffect, useMemo, useState } from "react";
import { Building2, ExternalLink, Mail, MapPin, Phone, School as SchoolIcon, Users, X } from "lucide-react";
import SuperAdminShell from "@/components/super-admin/SuperAdminShell";
import api from "@/services/api";

type SchoolRecord = {
  id: number;
  school_id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  principal_name: string;
  website: string;
  registration_number: string;
  status: string;
  created_at: string;
  updated_at: string;
  created_by_username: string;
  teacher_count: number;
  student_count: number;
};

type SchoolAdmin = {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  is_active: boolean;
  date_joined: string | null;
  last_login: string | null;
  membership_is_active: boolean;
  linked_at: string;
};

function getSchoolRows(data: any): SchoolRecord[] {
  return Array.isArray(data?.data) ? data.data : [];
}

function formatDate(value?: string | null) {
  if (!value) return "Never";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function SchoolManagementContent() {
  const [schools, setSchools] = useState<SchoolRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSchool, setSelectedSchool] = useState<SchoolRecord | null>(null);
  const [schoolAdmins, setSchoolAdmins] = useState<SchoolAdmin[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState("");
  const [search, setSearch] = useState("");

  async function loadSchools() {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/schools/");
      setSchools(getSchoolRows(response.data));
    } catch {
      setError("School records could not be loaded. Check the API connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadSchools(); }, []);

  const filteredSchools = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return schools;
    return schools.filter((school) => [school.name, school.school_id, school.city, school.state, school.email, school.principal_name].some((value) => value?.toLowerCase().includes(query)));
  }, [schools, search]);

  const totals = useMemo(() => ({
    teachers: schools.reduce((total, school) => total + (school.teacher_count || 0), 0),
    students: schools.reduce((total, school) => total + (school.student_count || 0), 0),
    approved: schools.filter((school) => school.status === "APPROVED").length,
  }), [schools]);

  async function showSchoolAdmins(school: SchoolRecord) {
    setSelectedSchool(school);
    setSchoolAdmins([]);
    setAdminError("");
    setAdminLoading(true);
    try {
      const response = await api.get(`/schools/${school.id}/admin-details/`);
      setSchoolAdmins(Array.isArray(response.data?.school_admins) ? response.data.school_admins : []);
    } catch {
      setAdminError("School Admin details could not be loaded. Please try again.");
    } finally {
      setAdminLoading(false);
    }
  }

  return (
    <SuperAdminShell title="School management" subtitle="Review school records and see their staff and student totals.">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><h2 className="text-2xl font-semibold tracking-tight text-slate-900">All schools</h2><p className="mt-1 text-sm text-slate-500">School contact and registration details, with teacher and student counts.</p></div>
        <div className="w-full sm:max-w-xs"><label className="sr-only" htmlFor="school-search">Search schools</label><input id="school-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search schools" /></div>
      </div>

      <section aria-label="School totals" className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Schools", value: schools.length, icon: Building2 },
          { label: "Teachers", value: totals.teachers, icon: Users },
          { label: "Students", value: totals.students, icon: SchoolIcon },
        ].map(({ label, value, icon: Icon }) => <article key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">{label}</p><span className="rounded-lg bg-blue-50 p-2 text-blue-700"><Icon size={18} /></span></div><p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{loading ? "…" : value}</p><p className="mt-1 text-xs text-slate-500">{label === "Schools" ? `${totals.approved} approved` : "Across all schools"}</p></article>)}
      </section>

      {error && <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error} <button onClick={() => void loadSchools()} className="ml-2 font-semibold underline">Retry</button></div>}

      {loading ? <div className="grid gap-4 lg:grid-cols-2">{[0, 1, 2, 3].map((item) => <div key={item} className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />)}</div> : filteredSchools.length === 0 ? <div className="rounded-xl border border-slate-200 bg-white px-5 py-16 text-center"><Building2 className="mx-auto text-slate-300" size={32} /><p className="mt-3 font-medium text-slate-800">{search ? "No matching schools" : "No schools registered yet"}</p><p className="mt-1 text-sm text-slate-500">{search ? "Try another search." : "School records will appear here when they are registered."}</p></div> : (
        <div className="grid gap-4 xl:grid-cols-2">{filteredSchools.map((school) => {
          const address = [school.address, school.city, school.state, school.postal_code, school.country].filter(Boolean).join(", ");
          const statusStyle = school.status === "APPROVED" ? "bg-emerald-50 text-emerald-700" : school.status === "REJECTED" ? "bg-red-50 text-red-700" : school.status === "SUSPENDED" ? "bg-slate-100 text-slate-700" : "bg-amber-50 text-amber-700";
          return <article key={school.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5"><div className="flex min-w-0 items-start gap-3"><span className="rounded-lg bg-blue-50 p-2 text-blue-700"><Building2 size={19} /></span><div className="min-w-0"><h3 className="truncate font-semibold text-slate-900">{school.name}</h3><p className="mt-0.5 text-xs text-slate-500">{school.school_id}</p></div></div><span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle}`}>{school.status.replaceAll("_", " ")}</span></div>
            <div className="grid gap-x-5 gap-y-4 p-5 sm:grid-cols-2">
              <div className="flex gap-2.5 text-sm text-slate-600"><Mail className="mt-0.5 shrink-0 text-slate-400" size={15} /><span className="break-all">{school.email || "No email"}</span></div>
              <div className="flex gap-2.5 text-sm text-slate-600"><Phone className="mt-0.5 shrink-0 text-slate-400" size={15} /><span>{school.phone || "No phone"}</span></div>
              <div className="flex gap-2.5 text-sm text-slate-600 sm:col-span-2"><MapPin className="mt-0.5 shrink-0 text-slate-400" size={15} /><span>{address || "No address provided"}</span></div>
              <div className="text-xs"><p className="text-slate-400">Principal</p><p className="mt-1 font-medium text-slate-700">{school.principal_name || "—"}</p></div>
              <div className="text-xs"><p className="text-slate-400">Registration number</p><p className="mt-1 font-medium text-slate-700">{school.registration_number || "—"}</p></div>
              <div className="text-xs"><p className="text-slate-400">Website</p>{school.website ? <a href={school.website} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 font-medium text-blue-700 hover:underline">{school.website}<ExternalLink size={12} /></a> : <p className="mt-1 font-medium text-slate-700">—</p>}</div>
              <div className="text-xs"><p className="text-slate-400">Registered</p><p className="mt-1 font-medium text-slate-700">{formatDate(school.created_at)}</p></div>
              <div className="text-xs"><p className="text-slate-400">Last updated</p><p className="mt-1 font-medium text-slate-700">{formatDate(school.updated_at)}</p></div>
              <div className="text-xs"><p className="text-slate-400">Registered by</p><p className="mt-1 font-medium text-slate-700">{school.created_by_username || "—"}</p></div>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3"><div className="flex gap-4 text-xs"><span className="text-slate-600"><strong className="text-slate-900">{school.teacher_count ?? 0}</strong> teachers</span><span className="text-slate-600"><strong className="text-slate-900">{school.student_count ?? 0}</strong> students</span></div><button onClick={() => void showSchoolAdmins(school)} className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50">School Admin details</button></div>
          </article>;
        })}</div>
      )}

      {selectedSchool && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedSchool(null); }}><section role="dialog" aria-modal="true" aria-labelledby="school-admin-dialog-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"><div className="flex items-start justify-between border-b border-slate-100 p-5 sm:p-6"><div><p className="text-xs font-semibold uppercase tracking-wide text-blue-700">{selectedSchool.school_id}</p><h2 id="school-admin-dialog-title" className="mt-1 text-xl font-semibold text-slate-900">School Admin · {selectedSchool.name}</h2><p className="mt-1 text-sm text-slate-500">Account and school membership details</p></div><button onClick={() => setSelectedSchool(null)} aria-label="Close School Admin details" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X size={18} /></button></div>
        <div className="p-5 sm:p-6">{adminLoading ? <div className="py-12 text-center text-sm text-slate-500">Loading School Admin details…</div> : adminError ? <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{adminError}<button onClick={() => void showSchoolAdmins(selectedSchool)} className="ml-2 font-semibold underline">Retry</button></div> : schoolAdmins.length === 0 ? <div className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center"><Users className="mx-auto text-slate-300" size={28} /><p className="mt-3 text-sm font-medium text-slate-800">No School Admin linked</p><p className="mt-1 text-xs text-slate-500">This school does not have a School Admin account yet.</p></div> : <div className="grid gap-4 sm:grid-cols-2">{schoolAdmins.map((admin) => <article key={`${admin.id}-${admin.linked_at}`} className="rounded-xl border border-slate-200 p-4"><div className="mb-4 flex items-start justify-between gap-3"><div><h3 className="font-semibold text-slate-900">{[admin.first_name, admin.last_name].filter(Boolean).join(" ") || admin.username}</h3><p className="mt-1 text-sm text-slate-500">@{admin.username}</p></div><span className={`rounded-full px-2 py-1 text-[10px] font-medium ${admin.is_active && admin.membership_is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{admin.is_active && admin.membership_is_active ? "Active" : "Inactive"}</span></div><dl className="space-y-3 text-xs"><div><dt className="text-slate-400">Email</dt><dd className="mt-1 break-all font-medium text-slate-700">{admin.email || "—"}</dd></div><div><dt className="text-slate-400">Role</dt><dd className="mt-1 font-medium text-slate-700">{admin.role.replaceAll("_", " ")}</dd></div><div><dt className="text-slate-400">Account created</dt><dd className="mt-1 font-medium text-slate-700">{formatDate(admin.date_joined)}</dd></div><div><dt className="text-slate-400">Last login</dt><dd className="mt-1 font-medium text-slate-700">{formatDate(admin.last_login)}</dd></div><div><dt className="text-slate-400">Linked to this school</dt><dd className="mt-1 font-medium text-slate-700">{formatDate(admin.linked_at)}</dd></div></dl></article>)}</div>}</div>
      </section></div>}
    </SuperAdminShell>
  );
}

export default function SchoolManagement() {
  return <SchoolManagementContent />;
}
