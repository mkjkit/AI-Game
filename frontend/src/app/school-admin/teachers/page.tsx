"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import api from "@/services/api";
import { RefreshCw, UserPlus, Users } from "lucide-react";

type Teacher = {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
};

type TeacherListResponse = {
  school?: { school_id: string; name: string };
  count: number;
  teachers: Teacher[];
};

const emptyForm = {
  username: "",
  first_name: "",
  last_name: "",
  email: "",
  temporary_password: "",
};

function getErrorMessage(error: any): string {
  const data = error?.response?.data;
  if (!data) return "Unable to connect to the server. Please try again.";
  if (typeof data === "string") return data;
  return Object.entries(data)
    .map(([key, value]) => {
      const detail = Array.isArray(value) ? value.join(", ") : String(value);
      return `${key}: ${detail}`;
    })
    .join(" | ");
}

function TeacherManagementContent() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [schoolName, setSchoolName] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadTeachers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get<TeacherListResponse>("/schools/teachers/");
      setTeachers(response.data.teachers || []);
      setSchoolName(response.data.school?.name || "");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTeachers();
  }, [loadTeachers]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await api.post("/schools/teachers/", {
        username: form.username.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim(),
        temporary_password: form.temporary_password,
      });
      setMessage(response.data.message || "Teacher account created successfully.");
      setForm(emptyForm);
      await loadTeachers();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="school-admin-modern flex min-h-screen bg-slate-50 font-sans">
      <Sidebar variant="dashboard" />
      <main className="min-w-0 flex-1">
        <Topbar variant="dashboard" />
        <div className="school-admin-content space-y-6">
          <header className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">Teacher Management</h1>
              <p className="mt-1 text-sm text-slate-500">
                {schoolName ? `Manage teacher accounts for ${schoolName}.` : "Register and view teachers linked to your school."}
              </p>
            </div>
            <button type="button" onClick={() => void loadTeachers()} disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">
              <RefreshCw size={16} /> Refresh list
            </button>
          </header>

          {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
          {message && <div role="status" className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">{message}</div>}

          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <span className="rounded-lg bg-blue-50 p-2 text-blue-700"><UserPlus size={20} /></span>
              <div>
                <h2 className="font-semibold text-slate-900">Create teacher account</h2>
                <p className="text-sm text-slate-500">The teacher can sign in at the common platform login page.</p>
              </div>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="First name" name="first_name" value={form.first_name} onChange={(value) => setForm((old) => ({ ...old, first_name: value }))} required />
                <Field label="Last name" name="last_name" value={form.last_name} onChange={(value) => setForm((old) => ({ ...old, last_name: value }))} />
                <Field label="Username" name="username" value={form.username} onChange={(value) => setForm((old) => ({ ...old, username: value }))} required />
                <Field label="Email address" name="email" type="email" value={form.email} onChange={(value) => setForm((old) => ({ ...old, email: value }))} required />
                <Field label="Initial password" name="temporary_password" type="password" value={form.temporary_password} onChange={(value) => setForm((old) => ({ ...old, temporary_password: value }))} required minLength={8} />
              </div>
              <p className="text-xs text-slate-500">Use a strong password and share it with the teacher through a secure channel.</p>
              <button type="submit" disabled={saving}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
                {saving ? "Creating account…" : "Create teacher"}
              </button>
            </form>
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="rounded-lg bg-indigo-50 p-2 text-indigo-700"><Users size={20} /></span>
                <div>
                  <h2 className="font-semibold text-slate-900">Registered teachers</h2>
                  <p className="text-sm text-slate-500">{teachers.length} teacher account(s)</p>
                </div>
              </div>
            </div>
            {loading ? <p className="p-8 text-center text-sm text-slate-500">Loading teachers…</p> :
              teachers.length === 0 ? <p className="p-8 text-center text-sm text-slate-500">No teachers registered yet. Create the first teacher using the form above.</p> :
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr><th className="px-5 py-3">Teacher</th><th className="px-5 py-3">Username</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Role</th></tr>
                  </thead>
                  <tbody>{teachers.map((teacher) => (
                    <tr key={teacher.id} className="border-t border-slate-100">
                      <td className="px-5 py-3 font-medium text-slate-900">{[teacher.first_name, teacher.last_name].filter(Boolean).join(" ") || "—"}</td>
                      <td className="px-5 py-3">{teacher.username}</td>
                      <td className="px-5 py-3">{teacher.email}</td>
                      <td className="px-5 py-3"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">{teacher.role}</span></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>}
          </section>
        </div>
      </main>
    </div>
  );
}

function Field({ label, name, value, onChange, type = "text", required = false, minLength }: {
  label: string; name: string; value: string; onChange: (value: string) => void;
  type?: string; required?: boolean; minLength?: number;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input name={name} type={type} value={value} required={required} minLength={minLength}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
    </label>
  );
}

export default function TeachersPage() {
  return <ProtectedRoute allowedRoles={["SCHOOL_ADMIN"]}><TeacherManagementContent /></ProtectedRoute>;
}
