
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import api from "@/services/api";

type AcademicSession = {
  id: number;
  name: string;
  is_active: boolean;
};

type SchoolClass = {
  id: number;
  name: string;
  grade_level: number;
  academic_session: number;
  is_active: boolean;
};

type ClassSection = {
  id: number;
  name: string;
  capacity: number;
  is_active: boolean;
};

export default function ClassesPage() {
  const router = useRouter();

  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [sections, setSections] = useState<ClassSection[]>([]);

  const [selectedSession, setSelectedSession] = useState("");
  const [selectedClass, setSelectedClass] = useState("");

  const [className, setClassName] = useState("");
  const [gradeLevel, setGradeLevel] = useState("6");

  const [sectionName, setSectionName] = useState("");
  const [capacity, setCapacity] = useState("40");

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function getErrorMessage(err: any) {
    const data = err?.response?.data;
    if (!data) return "Something went wrong. Please try again.";
    return Object.entries(data)
      .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : String(value)}`)
      .join(" | ");
  }

  async function loadSessions() {
    const response = await api.get("/schools/academic-sessions/");
    const data = response.data;
    const rows = Array.isArray(data) ? data : data.results || [];
    setSessions(rows);

    const active = rows.find((item: AcademicSession) => item.is_active);
    if (active) setSelectedSession(String(active.id));
    else if (rows.length > 0) setSelectedSession(String(rows[0].id));
  }

  async function loadClasses(sessionId: string) {
    if (!sessionId) {
      setClasses([]);
      setSections([]);
      setSelectedClass("");
      return;
    }

    const response = await api.get(
      `/schools/classes/?session=${sessionId}`
    );
    const data = response.data;
    const rows = Array.isArray(data) ? data : data.results || [];
    setClasses(rows);

    setSelectedClass("");
    setSections([]);
  }

  async function loadSections(classId: string) {
    if (!classId) {
      setSections([]);
      return;
    }

    const response = await api.get(
      `/schools/classes/${classId}/sections/`
    );
    const data = response.data;
    setSections(Array.isArray(data) ? data : data.results || []);
  }

  
useEffect(() => {
  async function initialize() {
    const token = sessionStorage.getItem("access_token");

    if (!token) {
      setError("Your login session is missing. Please log in again.");
      setLoading(false);
      return;
    }

    try {
      const profile = await api.get("/auth/me/");

      if (profile.data.role !== "SCHOOL_ADMIN") {
        setError("Access denied. This page is only for School Admins.");
        setLoading(false);
        return;
      }
    } catch (err: any) {
      const status = err?.response?.status;

      if (status === 401 || status === 403) {
        setError("Your login session has expired or is invalid. Please log in again.");
      } else {
        setError("Unable to verify your account. Please check the backend connection and try again.");
      }

      setLoading(false);
      return;
    }

    try {
      await loadSessions();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  initialize();
}, []);
    



  useEffect(() => {
    if (!selectedSession) return;

    loadClasses(selectedSession).catch((err) => {
      setError(getErrorMessage(err));
    });
  }, [selectedSession]);

  useEffect(() => {
    if (!selectedClass) return;

    loadSections(selectedClass).catch((err) => {
      setError(getErrorMessage(err));
    });
  }, [selectedClass]);

  async function createClass(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await api.post("/schools/classes/", {
        name: className.trim(),
        grade_level: Number(gradeLevel),
        academic_session: Number(selectedSession),
        is_active: true,
      });

      setClassName("");
      setMessage("Class created successfully.");
      await loadClasses(selectedSession);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function createSection(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await api.post(
        `/schools/classes/${selectedClass}/sections/`,
        {
          name: sectionName.trim(),
          capacity: Number(capacity),
          is_active: true,
        }
      );

      setSectionName("");
      setMessage("Section created successfully.");
      await loadSections(selectedClass);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  if (loading) {
    return <div className="p-8">Loading classes...</div>;
  }

  return (
    <div className="school-admin-modern flex min-h-screen bg-slate-50 font-sans">
      <Sidebar variant="dashboard" />

      <main className="min-w-0 flex-1">
        <Topbar variant="dashboard" />

        <div className="school-admin-content space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Classes & Sections
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Create classes and manage their sections for each academic session.
            </p>
          </div>

          {message && (
            <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {message}
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <section className="rounded-xl border bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-slate-800">
              Select Academic Session
            </h2>

            <select
              value={selectedSession}
              onChange={(e) => setSelectedSession(e.target.value)}
              className="w-full max-w-md rounded-lg border p-3 text-slate-700"
            >
              <option value="">Select session</option>
              {sessions.map((session) => (
                <option key={session.id} value={session.id}>
                  {session.name}{session.is_active ? " (Active)" : ""}
                </option>
              ))}
            </select>

            {sessions.length === 0 && (
              <p className="mt-2 text-sm text-amber-700">
                Create an academic session before adding classes.
              </p>
            )}
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-slate-800">
                Create Class
              </h2>

              <form onSubmit={createClass} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Class / Grade
                  </label>
                  <select
                    value={gradeLevel}
                    onChange={(e) => setGradeLevel(e.target.value)}
                    className="w-full rounded-lg border p-3"
                    required
                  >
                    {Array.from({ length: 7 }, (_, i) => i + 6).map((grade) => (
                      <option key={grade} value={grade}>
                        Class {grade}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Display Name
                  </label>
                  <input
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    placeholder="Example: Class 6"
                    className="w-full rounded-lg border p-3"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={!selectedSession || !className.trim()}
                  className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Create Class
                </button>
              </form>
            </section>

            <section className="rounded-xl border bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-slate-800">
                Create Section
              </h2>

              <form onSubmit={createSection} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Select Class
                  </label>
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="w-full rounded-lg border p-3"
                    required
                  >
                    <option value="">Select class</option>
                    {classes.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Section Name
                  </label>
                  <input
                    value={sectionName}
                    onChange={(e) => setSectionName(e.target.value)}
                    placeholder="Example: A"
                    className="w-full rounded-lg border p-3"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Student Capacity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full rounded-lg border p-3"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={!selectedClass || !sectionName.trim()}
                  className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Create Section
                </button>
              </form>
            </section>
          </div>

          <section className="rounded-xl border bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-slate-800">
              Classes in Selected Session
            </h2>

            {classes.length === 0 ? (
              <p className="text-sm text-slate-500">
                No classes have been created for this session.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100 text-slate-600">
                    <tr>
                      <th className="p-3">Class</th>
                      <th className="p-3">Grade</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classes.map((item) => (
                      <tr key={item.id} className="border-t">
                        <td className="p-3 font-medium">{item.name}</td>
                        <td className="p-3">{item.grade_level}</td>
                        <td className="p-3">
                          {item.is_active ? "Active" : "Inactive"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {selectedClass && (
            <section className="rounded-xl border bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-slate-800">
                Sections in Selected Class
              </h2>

              {sections.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No sections have been created for this class.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 text-slate-600">
                      <tr>
                        <th className="p-3">Section</th>
                        <th className="p-3">Capacity</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sections.map((section) => (
                        <tr key={section.id} className="border-t">
                          <td className="p-3 font-medium">{section.name}</td>
                          <td className="p-3">{section.capacity}</td>
                          <td className="p-3">
                            {section.is_active ? "Active" : "Inactive"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
