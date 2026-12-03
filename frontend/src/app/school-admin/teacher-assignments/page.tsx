
"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import api from "@/services/api";

type AcademicSession = {
  id: number;
  name: string;
  is_active: boolean;
};

type Teacher = {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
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

type TeacherAssignment = {
  id: number;
  teacher: number;
  academic_session: number;
  school_class: number;
  section: number | null;
  subject_name: string;
  is_active: boolean;
  created_at: string;
};

function getRows<T>(data: any): T[] {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}

function getErrorMessage(err: any): string {
  const data = err?.response?.data;

  if (!data) {
    return "Something went wrong. Please check the backend connection.";
  }

  if (typeof data === "string") return data;

  return Object.entries(data)
    .map(([key, value]) => {
      const message = Array.isArray(value)
        ? value.join(", ")
        : typeof value === "object"
          ? JSON.stringify(value)
          : String(value);

      return `${key}: ${message}`;
    })
    .join(" | ");
}

export default function TeacherAssignmentsPage() {
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [sections, setSections] = useState<ClassSection[]>([]);
  const [sectionNames, setSectionNames] = useState<Record<number, string>>({});
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);

  const [selectedSession, setSelectedSession] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [subjectName, setSubjectName] = useState("");

  const [filterTeacher, setFilterTeacher] = useState("");
  const [filterClass, setFilterClass] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load academic sessions and teachers.
  useEffect(() => {
    async function initialize() {
      setLoading(true);
      setError("");

      try {
        const [sessionResponse, teacherResponse] = await Promise.all([
          api.get("/schools/academic-sessions/"),
          api.get("/schools/teachers/"),
        ]);

        const sessionRows = getRows<AcademicSession>(
          sessionResponse.data
        );

        const teacherRows: Teacher[] = Array.isArray(
          teacherResponse.data?.teachers
        )
          ? teacherResponse.data.teachers
          : [];

        setSessions(sessionRows);
        setTeachers(teacherRows);

        const activeSession = sessionRows.find(
          (item) => item.is_active
        );

        if (activeSession) {
          setSelectedSession(String(activeSession.id));
        } else if (sessionRows.length > 0) {
          setSelectedSession(String(sessionRows[0].id));
        }
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }

    initialize();
  }, []);

  // Load classes whenever the academic session changes.
  useEffect(() => {
    async function loadClasses() {
      if (!selectedSession) {
        setClasses([]);
        setSections([]);
        setSelectedClass("");
        return;
      }

      try {
        const response = await api.get(
          `/schools/classes/?session=${selectedSession}`
        );

        const rows = getRows<SchoolClass>(response.data);
        setClasses(rows);
        setSelectedClass("");
        setSelectedSection("");
        setSections([]);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    }

    loadClasses();
  }, [selectedSession]);

  // Load sections for the selected class in the assignment form.
  useEffect(() => {
    async function loadSections() {
      if (!selectedClass) {
        setSections([]);
        setSelectedSection("");
        return;
      }

      try {
        const response = await api.get(
          `/schools/classes/${selectedClass}/sections/`
        );

        setSections(getRows<ClassSection>(response.data));
        setSelectedSection("");
      } catch (err) {
        setError(getErrorMessage(err));
      }
    }

    loadSections();
  }, [selectedClass]);

  // Load section names for the assignment table.
  useEffect(() => {
    async function loadAllSectionNames() {
      if (classes.length === 0) {
        setSectionNames({});
        return;
      }

      try {
        const responses = await Promise.all(
          classes.map((item) =>
            api.get(`/schools/classes/${item.id}/sections/`)
          )
        );

        const names: Record<number, string> = {};

        responses.forEach((response) => {
          const rows = getRows<ClassSection>(response.data);

          rows.forEach((section) => {
            names[section.id] = section.name;
          });
        });

        setSectionNames(names);
      } catch (err) {
        setError(getErrorMessage(err));
      }
    }

    loadAllSectionNames();
  }, [classes]);

  // Load assignments using the selected filters.
  async function loadAssignments() {
    if (!selectedSession) {
      setAssignments([]);
      return;
    }

    const params = new URLSearchParams();
    params.set("session", selectedSession);

    if (filterTeacher) {
      params.set("teacher_id", filterTeacher);
    }

    if (filterClass) {
      params.set("class_id", filterClass);
    }

    try {
      const response = await api.get(
        `/schools/teacher-assignments/?${params.toString()}`
      );

      setAssignments(getRows<TeacherAssignment>(response.data));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    loadAssignments();
    // Filters intentionally trigger a fresh assignment request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSession, filterTeacher, filterClass]);

  async function createAssignment(event: React.FormEvent) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!selectedTeacher || !selectedSession || !selectedClass) {
      setError("Please select a teacher, session and class.");
      return;
    }

    if (!subjectName.trim()) {
      setError("Please enter a subject name.");
      return;
    }

    setSaving(true);

    try {
      await api.post("/schools/teacher-assignments/", {
        teacher: Number(selectedTeacher),
        academic_session: Number(selectedSession),
        school_class: Number(selectedClass),
        section: selectedSection ? Number(selectedSection) : null,
        subject_name: subjectName.trim(),
        is_active: true,
      });

      setMessage("Teacher assignment created successfully.");
      setSubjectName("");
      setSelectedSection("");

      await loadAssignments();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function getTeacherName(teacherId: number) {
    const teacher = teachers.find((item) => item.id === teacherId);

    if (!teacher) return `Teacher #${teacherId}`;

    return `${teacher.first_name} ${teacher.last_name}`.trim()
      || teacher.username;
  }

  function getClassName(classId: number) {
    const item = classes.find((schoolClass) => schoolClass.id === classId);
    return item?.name || `Class #${classId}`;
  }

  function getSessionName(sessionId: number) {
    const session = sessions.find((item) => item.id === sessionId);
    return session?.name || `Session #${sessionId}`;
  }

  if (loading) {
    return (
      <ProtectedRoute allowedRoles={["SCHOOL_ADMIN"]}>
        <div className="p-8">Loading teacher assignment data...</div>
      </ProtectedRoute>
    );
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
                Teacher Assignments
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Assign teachers to academic sessions, classes, sections and subjects.
              </p>
            </div>

            {message && (
              <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                {message}
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            <section className="rounded-xl border bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-slate-800">
                Create Teacher Assignment
              </h2>

              <form onSubmit={createAssignment} className="space-y-5">

                <div className="grid gap-4 md:grid-cols-2">

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Academic Session
                    </label>

                    <select
                      value={selectedSession}
                      onChange={(e) => setSelectedSession(e.target.value)}
                      className="w-full rounded-lg border p-3"
                      required
                    >
                      <option value="">Select session</option>

                      {sessions.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}{item.is_active ? " (Active)" : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Teacher
                    </label>

                    <select
                      value={selectedTeacher}
                      onChange={(e) => setSelectedTeacher(e.target.value)}
                      className="w-full rounded-lg border p-3"
                      required
                    >
                      <option value="">Select teacher</option>

                      {teachers.map((teacher) => (
                        <option key={teacher.id} value={teacher.id}>
                          {teacher.first_name} {teacher.last_name}
                          {" "}({teacher.username})
                        </option>
                      ))}
                    </select>

                    {teachers.length === 0 && (
                      <p className="mt-1 text-xs text-amber-700">
                        No active teachers found. Register a teacher first.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Class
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
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Section (Optional)
                    </label>

                    <select
                      value={selectedSection}
                      onChange={(e) => setSelectedSection(e.target.value)}
                      className="w-full rounded-lg border p-3"
                      disabled={!selectedClass}
                    >
                      <option value="">All sections / No specific section</option>

                      {sections.map((section) => (
                        <option key={section.id} value={section.id}>
                          {section.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-slate-700">
                      Subject Name
                    </label>

                    <input
                      type="text"
                      value={subjectName}
                      onChange={(e) => setSubjectName(e.target.value)}
                      placeholder="Example: Mathematics, Physics, English"
                      className="w-full rounded-lg border p-3"
                      required
                    />
                  </div>

                </div>

                <button
                  type="submit"
                  disabled={
                    saving ||
                    !selectedSession ||
                    !selectedTeacher ||
                    !selectedClass ||
                    !subjectName.trim()
                  }
                  className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving Assignment..." : "Assign Teacher"}
                </button>

              </form>
            </section>

            <section className="rounded-xl border bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-semibold text-slate-800">
                Assignment Filters
              </h2>

              <div className="grid gap-4 md:grid-cols-3">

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

                    {sessions.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Filter by Teacher
                  </label>

                  <select
                    value={filterTeacher}
                    onChange={(e) => setFilterTeacher(e.target.value)}
                    className="w-full rounded-lg border p-3"
                  >
                    <option value="">All teachers</option>

                    {teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.first_name} {teacher.last_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">
                    Filter by Class
                  </label>

                  <select
                    value={filterClass}
                    onChange={(e) => setFilterClass(e.target.value)}
                    className="w-full rounded-lg border p-3"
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
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-slate-800">
                  Assigned Teachers
                </h2>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700">
                  {assignments.length} assignments
                </span>
              </div>

              {assignments.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  No teacher assignments found for the selected filters.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-100 text-slate-600">
                      <tr>
                        <th className="p-3">Teacher</th>
                        <th className="p-3">Session</th>
                        <th className="p-3">Class</th>
                        <th className="p-3">Section</th>
                        <th className="p-3">Subject</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {assignments.map((item) => (
                        <tr key={item.id} className="border-t">
                          <td className="p-3 font-medium">
                            {getTeacherName(item.teacher)}
                          </td>

                          <td className="p-3">
                            {getSessionName(item.academic_session)}
                          </td>

                          <td className="p-3">
                            {getClassName(item.school_class)}
                          </td>

                          <td className="p-3">
                            {item.section
                              ? sectionNames[item.section] || `Section #${item.section}`
                              : "All sections"}
                          </td>

                          <td className="p-3">
                            {item.subject_name}
                          </td>

                          <td className="p-3">
                            <span
                              className={
                                item.is_active
                                  ? "rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700"
                                  : "rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600"
                              }
                            >
                              {item.is_active ? "Active" : "Inactive"}
                            </span>
                          </td>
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
