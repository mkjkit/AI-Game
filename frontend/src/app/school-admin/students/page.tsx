
"use client";

import { useState } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import api from "@/services/api";

export default function StudentsPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<any>(null);

  async function handleImport(event: React.FormEvent) {
    event.preventDefault();

    setError("");
    setResult(null);

    if (!file) {
      setError("Please select a CSV file.");
      return;
    }

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Only CSV files are supported.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);

    try {
      const response = await api.post(
        "/schools/students/import-csv/",
        formData,
        {
          headers: {
          "Content-Type": undefined,
          },
        }
      );

      setResult(response.data);
      setFile(null);

      const input = document.getElementById(
        "student-csv"
      ) as HTMLInputElement | null;

      if (input) input.value = "";
    } catch (err: any) {
      const data = err?.response?.data;

      if (data && typeof data === "object") {
        setError(
          Object.entries(data)
            .map(([key, value]) =>
              `${key}: ${Array.isArray(value) ? value.join(", ") : String(value)}`
            )
            .join(" | ")
        );
      } else {
        setError("Unable to import students. Please try again.");
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <ProtectedRoute allowedRoles={["SCHOOL_ADMIN"]}>
      <div className="school-admin-modern flex min-h-screen bg-slate-50 font-sans">
        <Sidebar variant="dashboard" />

        <main className="min-w-0 flex-1">
          <Topbar variant="dashboard" />

          <div className="school-admin-content space-y-6">
            <div>
              <h1>Student Management</h1>
              <p className="mt-1 text-sm text-slate-500">
                Register students and manage their parent or guardian details.
              </p>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {result && (
              <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                <h3 className="mb-2">Import completed</h3>
                <pre className="whitespace-pre-wrap text-sm">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </div>
            )}

            <section className="max-w-3xl rounded-xl border bg-white p-6 shadow-sm">
              <h2>Bulk Student Registration</h2>

              <p className="mb-5 mt-2 text-sm text-slate-500">
                Upload a CSV file containing student and parent information.
                The system will create student accounts, create or reuse
                parent accounts, and link them together.
              </p>

              <div className="mb-5 rounded-lg bg-blue-50 p-4 text-sm text-blue-900">
                <strong>Required CSV columns</strong>

                <p className="mt-2">
                  admission_id, academic_session, class, section,
                  student_first_name, parent_name, parent_phone
                </p>

                <p className="mt-2">
                  Optional: student_email, student_last_name, parent_email,
                  relationship
                </p>
                <p className="mt-2">
                  Parent accounts are matched by phone number. The same parent
                  account is reused for all children with that phone number.
                </p>
              </div>

              <form onSubmit={handleImport} className="space-y-5">
                <div>
                  <label htmlFor="student-csv">
                    Select Student CSV File
                  </label>

                  <input
                    id="student-csv"
                    type="file"
                    accept=".csv,text/csv"
                    onChange={(e) =>
                      setFile(e.target.files?.[0] || null)
                    }
                    required
                  />

                  {file && (
                    <p className="mt-2 text-sm text-slate-500">
                      Selected file: {file.name}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!file || uploading}
                  className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {uploading ? "Importing Students..." : "Import Students"}
                </button>
              </form>
            </section>

            <section className="max-w-3xl rounded-xl border bg-white p-6 shadow-sm">
              <h2>How Student and Parent Registration Works</h2>

              <ol className="mt-4 list-inside list-decimal space-y-3 text-sm text-slate-600">
                <li>School Admin uploads the student CSV file.</li>
                <li>Student accounts are created.</li>
                <li>Parent accounts are found or created using the parent's phone number.</li>
                <li>One parent account is reused and linked to every child with that phone number.</li>
                <li>Student enrollment in the selected class and section is created during CSV import.</li>
              </ol>
            </section>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
