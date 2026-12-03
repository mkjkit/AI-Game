
"use client";

import { useEffect, useState, type FormEvent } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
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
};

type ClassSection = {
  id: number;
  name: string;
  capacity: number;
};

type Enrollment = {
  id: number;
  student: number;
  academic_session: number;
  school_class: number;
  section: number;
  admission_id: string;
  roll_number: string;
  status: string;
};

function getRows<T>(data: any): T[] {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.results) ? data.results : [];
}

function getErrorMessage(err: any) {
  const data = err?.response?.data;

  if (!data) {
    return "Something went wrong. Please check the backend connection.";
  }

  if (typeof data === "string") return data;

  return Object.entries(data)
    .map(([key, value]) =>
      `${key}: ${Array.isArray(value) ? value.join(", ") : String(value)}`
    )
    .join(" | ");
}

export default function EnrollmentsPage() {
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [sections, setSections] = useState<ClassSection[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  const [selectedSession, setSelectedSession] = useState("");
  const [selectedClass, setSelectedClass] = useState("");

  const [studentId, setStudentId] = useState("");
  const [admissionId, setAdmissionId] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [selectedSection, setSelectedSection] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadSessions() {
    const response = await api.get("/schools/academic-sessions/");
    const rows = getRows<AcademicSession>(response.data);

    setSessions(rows);

    const active = rows.find((item) => item.is_active);
    const initial = active || rows[0];

    if (initial) {
      setSelectedSession(String(initial.id));
    }
  }

  async function loadClasses(sessionId: string) {
    if (!sessionId) {
      setClasses([]);
      setSelectedClass("");
      setSections([]);
      setSelectedSection("");
      return;
    }

    const response = await api.get(
      `/schools/classes/?session=${sessionId}`
    );

    setClasses(getRows<SchoolClass>(response.data));
  }

  async function loadSections(classId: string) {
    if (!classId) {
      setSections([]);
      setSelectedSection("");
      return;
    }

    const response = await api.get(
      `/schools/classes/${classId}/sections/`
    );

    setSections(getRows<ClassSection>(response.data));
  }

  async function loadEnrollments() {
    if (!selectedSession) {
      setEnrollments([]);
      return;
    }

    const params = new URLSearchParams();
    params.set("session", selectedSession);

    if (selectedClass) {
      params.set("class_id", selectedClass);
    }

    const response = await api.get(
      `/schools/enrollments/?${params.toString()}`
    );

    setEnrollments(getRows<Enrollment>(response.data));
  }

  useEffect(() => {
    async function initialize() {
      try {
        const token = sessionStorage.getItem("access_token");

        if (!token) {
          setError("Your login session is missing. Please log in again.");
          return;
        }

        const profile = await api.get("/auth/me/");

        if (profile.data.role !== "SCHOOL_ADMIN") {
          setError("Access denied. Only School Admins can manage enrollments.");
          return;
        }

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

    async function updateClasses() {
      try {
        setSelectedClass("");
        setSections([]);
        setSelectedSection("");
        await loadClasses(selectedSession);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    }

    updateClasses();
  }, [selectedSession]);

  useEffect(() => {
    if (!selectedClass) {
      setSections([]);
      setSelectedSection("");
      return;
    }

    loadSections(selectedClass).catch((err) => {
      setError(getErrorMessage(err));
    });
  }, [selectedClass]);

  useEffect(() => {
    loadEnrollments().catch((err) => {
      setError(getErrorMessage(err));
    });
  }, [selectedSession, selectedClass]);

  async function createEnrollment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!studentId || !selectedSession || !selectedClass || !selectedSection) {
      setError("Please complete all required fields.");
      return;
    }

    setSaving(true);

    try {
      await api.post("/schools/enrollments/", {
        student: Number(studentId),
        academic_session: Number(selectedSession),
        school_class: Number(selectedClass),
        section: Number(selectedSection),
        admission_id: admissionId.trim(),
        roll_number: rollNumber.trim(),
        status: "ACTIVE",
      });

      setMessage("Student enrolled successfully.");

      setStudentId("");
      setAdmissionId("");
      setRollNumber("");

      await loadEnrollments();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function getClassName(id: number) {
    return classes.find((item) => item.id === id)?.name || `Class ID: ${id}`;
  }

  function getSectionName(id: number) {
    return sections.find((item) => item.id === id)?.name || `Section ID: ${id}`;
  }

  if (loading) {
    return <div className="p-8">Loading enrollments...</div>;
  }

  return (
    <ProtectedRoute allowedRoles={["SCHOOL_ADMIN"]}>
      <div className="school-admin-modern flex min-h-screen bg-slate-50 font-sans">
        <Sidebar variant="dashboard" />

        <main className="min-w-0 flex-1">
          <Topbar variant="dashboard" />

          <div className="school-admin-content space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-800">
                Student Enrollments
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                View and manage student enrollment in academic sessions,
                classes and sections.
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
                Filter Enrollments
              </h2>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Academic Session
                  </label>
                  <select
                    value={selectedSession}
                    onChange={(e) => setSelectedSession(e.target.value)}
                    className="w-full rounded-lg border p-3"
                  >
                    <option value="">Select session</option>
                    {sessions.map((session) => (
                      <option key={session.id} value={session.id}>
                        {session.name}
                        {session.is_active ? " (Active)" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Class
                  </label>
                  <select
                    value={selectedClass}
                    onChange={(e) => setSelectedClass(e.target.value)}
                    className="w-full rounded-lg border p-3"
                    disabled={!selectedSession}
                  >
                    <option value="">All classes</option>
                    {classes.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            <section className="rounded-xl border bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-slate-800">
                Create Manual Enrollment
              </h2>

              <p className="mb-4 text-sm text-slate-500">
                Enter the existing student account ID and select the
                academic session, class and section.
              </p>

              <form
                onSubmit={createEnrollment}
                className="grid gap-4 md:grid-cols-2"
              >
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Student User ID
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="w-full rounded-lg border p-3"
                    placeholder="Example: 25"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Admission ID
                  </label>
                  <input
                    value={admissionId}
                    onChange={(e) => setAdmissionId(e.target.value)}
                    className="w-full rounded-lg border p-3"
                    placeholder="Example: K-123"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Roll Number
                  </label>
                  <input
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    className="w-full rounded-lg border p-3"
                    placeholder="Example: 01"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Section
                  </label>
                  <select
                    value={selectedSection}
                    onChange={(e) => setSelectedSection(e.target.value)}
                    className="w-full rounded-lg border p-3"
                    disabled={!selectedClass}
                    required
                  >
                    <option value="">Select section</option>
                    {sections.map((section) => (
                      <option key={section.id} value={section.id}>
                        {section.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <button
                    type="submit"
                    disabled={
                      saving ||
                      !studentId ||
                      !selectedSession ||
                      !selectedClass ||
                      !selectedSection
                    }
                    className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "Saving Enrollment..." : "Create Enrollment"}
                  </button>
                </div>
              </form>
            </section>

            <section className="rounded-xl border bg-white p-5 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-slate-800">
                  Enrollment Records
                </h2>
                <span className="text-sm text-slate-500">
                  {enrollments.length} records
                </span>
              </div>

              {enrollments.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No enrollments found for the selected filters.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 text-slate-600">
                      <tr>
                        <th className="p-3">Student ID</th>
                        <th className="p-3">Admission ID</th>
                        <th className="p-3">Class</th>
                        <th className="p-3">Section</th>
                        <th className="p-3">Roll Number</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {enrollments.map((item) => (
                        <tr key={item.id} className="border-t">
                          <td className="p-3">{item.student}</td>
                          <td className="p-3 font-medium">
                            {item.admission_id || "-"}
                          </td>
                          <td className="p-3">
                            {getClassName(item.school_class)}
                          </td>
                          <td className="p-3">
                            {getSectionName(item.section)}
                          </td>
                          <td className="p-3">{item.roll_number || "-"}</td>
                          <td className="p-3">{item.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
