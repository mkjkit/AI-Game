
"use client";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import { useState } from "react";
import api from "@/services/api";

export default function TeachersPage() {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    username: "",
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  });

  

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    setError("");
    setMessage("");
    setSaving(true);

    try {
      const response = await api.post("/schools/teachers/", {
        username: form.username.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      setMessage(
        response.data.message || "Teacher account created successfully."
      );

      setForm({
        username: "",
        first_name: "",
        last_name: "",
        email: "",
        password: "",
      });
    } catch (err: any) {
      const data = err?.response?.data;

      if (data && typeof data === "object") {
        setError(
          Object.entries(data)
            .map(([key, value]) => {
              const detail = Array.isArray(value)
                ? value.join(", ")
                : String(value);

              return `${key}: ${detail}`;
            })
            .join(" | ")
        );
      } else {
        setError("Unable to create teacher. Please try again.");
      }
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
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Teacher Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Register and manage teachers in your school.
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {message && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              {message}
            </div>
          )}

          <section className="max-w-3xl rounded-xl border bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-800">
                Register New Teacher
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Enter the teacher's account details below.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="first_name">
                    First Name
                  </label>

                  <input
                    id="first_name"
                    name="first_name"
                    value={form.first_name}
                    onChange={handleChange}
                    placeholder="Enter first name"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="last_name">
                    Last Name
                  </label>

                  <input
                    id="last_name"
                    name="last_name"
                    value={form.last_name}
                    onChange={handleChange}
                    placeholder="Enter last name"
                  />
                </div>

                <div>
                  <label htmlFor="username">
                    Username
                  </label>

                  <input
                    id="username"
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    placeholder="Create username"
                    autoComplete="username"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email">
                    Email Address
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="teacher@school.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password">
                  Initial Password
                </label>

                <input
                  id="password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Set an initial password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <p className="mt-2 text-xs text-slate-500">
                  Share initial credentials securely with the teacher.
                  Never send passwords through an unprotected channel.
                </p>
              </div>

              <div className="border-t pt-5">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Creating Teacher..." : "Create Teacher Account"}
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>
    </div>
  );



return (
  <ProtectedRoute allowedRoles={["SCHOOL_ADMIN"]}>
    <div className="school-admin-modern flex min-h-screen bg-slate-50 font-sans">
      <Sidebar variant="dashboard" />

      <main className="min-w-0 flex-1">
        <Topbar variant="dashboard" />

        {/* Keep your existing Teachers page content here */}
      </main>
    </div>
  </ProtectedRoute>
);
}
