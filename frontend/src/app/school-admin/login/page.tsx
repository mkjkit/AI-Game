
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import api from "@/services/api";
import { GraduationCap, Lock, User } from "lucide-react";

export default function SchoolAdminLogin() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const tokenResponse = await api.post("/auth/token/", {
        username,
        password,
      });

      const { access, refresh } = tokenResponse.data;

      const userResponse = await api.get("/auth/me/", {
        headers: {
          Authorization: `Bearer ${access}`,
        },
      });

      if (userResponse.data.role !== "SCHOOL_ADMIN") {
        setError("This account is not authorised for the School Admin portal.");
        return;
      }

      sessionStorage.setItem("access_token", access);
      sessionStorage.setItem("refresh_token", refresh);

      router.push("/school-admin/dashboard");
    } catch (err: any) {
  console.error("Login error:", err.response?.data || err);

  const status = err.response?.status;

  if (status === 401) {
    setError("Invalid username or password.");
  } else if (status === 403) {
    setError("This account does not have School Admin access.");
  } else if (!err.response) {
    setError("Cannot connect to the server. Please try again.");
  } else {
    setError(
      err.response?.data?.detail ||
      "Something went wrong. Please try again."
    );
  }
} finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">

      {/* Left: School image */}
      <section className="relative hidden lg:block min-h-screen">
        <Image
          src="/images/school-admin-login.png"
          alt="School administrator working in a modern school"
          fill
          priority
          className="object-cover"
          sizes="50vw"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-blue-950/90 via-blue-900/20 to-transparent" />

        <div className="absolute bottom-12 left-12 right-12 text-white">
          <div className="flex items-center gap-3 mb-5">
            <GraduationCap size={38} />
            <span className="text-2xl font-bold">
              School Learning Platform
            </span>
          </div>

          <h1 className="text-4xl font-bold leading-tight">
            Manage your school.
            <br />
            Empower every learner.
          </h1>

          <p className="mt-4 text-lg text-blue-100">
            One platform to manage academic sessions, teachers,
            students and school activities.
          </p>
        </div>
      </section>

      {/* Right: Login form */}
      <section className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">

          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <GraduationCap className="text-blue-600" size={36} />
            <span className="text-xl font-bold text-gray-900">
              School Learning Platform
            </span>
          </div>

          <div className="mb-8">
            <p className="text-sm font-semibold text-blue-600 uppercase tracking-wider">
              School Administration
            </p>

            <h2 className="mt-3 text-3xl font-bold text-gray-900">
              Welcome back
            </h2>

            <p className="mt-2 text-gray-500">
              Sign in to manage your school.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Username
              </label>

              <div className="flex items-center border border-gray-300 rounded-xl px-4 focus-within:ring-2 focus-within:ring-blue-500">
                <User size={20} className="text-gray-400" />

                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="w-full p-4 outline-none bg-transparent text-gray-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>

              <div className="flex items-center border border-gray-300 rounded-xl px-4 focus-within:ring-2 focus-within:ring-blue-500">
                <Lock size={20} className="text-gray-400" />

                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full p-4 outline-none bg-transparent text-gray-900"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 py-4 font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>

          </form>

          <p className="mt-10 text-center text-sm text-gray-400">
            Secure School Learning Platform
          </p>

        </div>
      </section>
    </main>
  );
}
