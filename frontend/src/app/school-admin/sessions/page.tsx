
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/services/api";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import { Plus, CalendarDays, CheckCircle, RefreshCw } from "lucide-react";

interface AcademicSession {
  id: number;
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export default function AcademicSessionsPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const getToken = () => sessionStorage.getItem("access_token");

  const loadSessions = async () => {
    const token = getToken();

    if (!token) {
      router.replace("/school-admin/login");
      return;
    }

    try {
      const response = await api.get("/schools/academic-sessions/", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setSessions(
        Array.isArray(response.data)
          ? response.data
          : response.data.results || []
      );
    } catch (err: any) {
      if (err.response?.status === 401) {
        sessionStorage.clear();
        router.replace("/school-admin/login");
      } else {
        setError("Unable to load academic sessions.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = getToken();

    if (!token) {
      router.replace("/school-admin/login");
      return;
    }

    api.get("/auth/me/", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((response) => {
        if (response.data.role !== "SCHOOL_ADMIN") {
          sessionStorage.clear();
          router.replace("/school-admin/login");
          return;
        }

        setUsername(response.data.username);
        loadSessions();
      })
      .catch(() => {
        sessionStorage.clear();
        router.replace("/school-admin/login");
      });
  }, [router]);

  const createSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (endDate <= startDate) {
      setError("End date must be later than start date.");
      return;
    }

    setSaving(true);

    try {
      const token = getToken();

      await api.post(
        "/schools/academic-sessions/",
        {
          name,
          start_date: startDate,
          end_date: endDate,
          is_active: false,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setName("");
      setStartDate("");
      setEndDate("");
      setSuccess("Academic session created successfully.");

      await loadSessions();
    } catch (err: any) {
      const data = err.response?.data;

      setError(
        typeof data === "object"
          ? Object.entries(data)
              .map(([key, value]) => `${key}: ${String(value)}`)
              .join(" | ")
          : "Unable to create academic session."
      );
    } finally {
      setSaving(false);
    }
  };

  const activateSession = async (id: number) => {
    setError("");
    setSuccess("");

    try {
      const token = getToken();

      await api.post(
        `/schools/academic-sessions/${id}/activate/`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setSuccess("Academic session activated successfully.");
      await loadSessions();
    } catch (err: any) {
      setError(
        err.response?.data?.detail ||
        "Unable to activate this academic session."
      );
    }
  };

  return (
    <div className="school-admin-modern flex min-h-screen bg-slate-50 font-sans">
      <Sidebar variant="dashboard" />

      <div className="min-w-0 flex-1">
        <Topbar username={username} variant="dashboard" />

        <main className="school-admin-content">
          <div className="mb-8">
            <div className="flex items-center gap-3">
              <CalendarDays className="text-blue-600" size={30} />
              <h1 className="text-2xl font-bold text-slate-900">
                Academic Sessions
              </h1>
            </div>

            <p className="mt-2 text-slate-500">
              Create and manage your school's academic years.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700">
              {success}
            </div>
          )}

          <div className="mb-8 rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-slate-800">
              <Plus size={21} className="text-blue-600" />
              Create Academic Session
            </h2>

            <form onSubmit={createSession}>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Session Name
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. 2026-2027"
                    className="w-full rounded-lg border border-slate-300 p-3 text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 p-3 text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    min={startDate || undefined}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 p-3 text-slate-900 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="mt-6 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <Plus size={18} />
                {saving ? "Creating..." : "Create Session"}
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">
                Existing Academic Sessions
              </h2>

              <button
                onClick={() => {
                  setLoading(true);
                  loadSessions();
                }}
                className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800"
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            {loading ? (
              <p className="py-8 text-center text-slate-500">
                Loading sessions...
              </p>
            ) : sessions.length === 0 ? (
              <div className="py-10 text-center">
                <CalendarDays
                  size={40}
                  className="mx-auto mb-3 text-slate-300"
                />
                <p className="font-medium text-slate-700">
                  No academic sessions created yet.
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Create your first academic session above.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b bg-slate-50 text-slate-600">
                    <tr>
                      <th className="p-4">Session</th>
                      <th className="p-4">Start Date</th>
                      <th className="p-4">End Date</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y">
                    {sessions.map((session) => (
                      <tr key={session.id}>
                        <td className="p-4 font-semibold text-slate-800">
                          {session.name}
                        </td>

                        <td className="p-4 text-slate-600">
                          {session.start_date}
                        </td>

                        <td className="p-4 text-slate-600">
                          {session.end_date}
                        </td>

                        <td className="p-4">
                          {session.is_active ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                              <CheckCircle size={14} />
                              Active
                            </span>
                          ) : (
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                              Inactive
                            </span>
                          )}
                        </td>

                        <td className="p-4">
                          {!session.is_active && (
                            <button
                              onClick={() => activateSession(session.id)}
                              className="font-medium text-blue-600 hover:text-blue-800"
                            >
                              Activate
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
