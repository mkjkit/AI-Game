"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/services/api";
import { GraduationCap, Lock, User } from "lucide-react";

const ROLE_ROUTES: Record<string, string> = {
  SUPER_ADMIN: "/super-admin/dashboard",
  SCHOOL_ADMIN: "/school-admin/dashboard",
  TEACHER: "/teacher/dashboard",
  STUDENT: "/student/dashboard",
  PARENT: "/parent/dashboard",
};

const ROLE_PATHS: Record<string, string> = {
  SUPER_ADMIN: "/super-admin/",
  SCHOOL_ADMIN: "/school-admin/",
  TEACHER: "/teacher/",
  STUDENT: "/student/",
  PARENT: "/parent/",
};

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const tokenResponse = await api.post("/auth/token/", { username, password });
      const { access, refresh } = tokenResponse.data;

      const userResponse = await api.get("/auth/me/", {
        headers: { Authorization: `Bearer ${access}` },
      });

      const role = userResponse.data.role as string;
      const dashboard = ROLE_ROUTES[role];
      if (!dashboard) {
        setError("This account does not have an active platform role.");
        return;
      }

      sessionStorage.setItem("access_token", access);
      sessionStorage.setItem("refresh_token", refresh);

      const requestedPath = new URLSearchParams(window.location.search).get("next");
      const allowedPrefix = ROLE_PATHS[role];
      const destination =
        requestedPath &&
        requestedPath.startsWith(allowedPrefix) &&
        !requestedPath.startsWith("//") &&
        !requestedPath.includes("\\\\")
          ? requestedPath
          : dashboard;

      router.replace(destination);
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.detail ||
          "Login failed. Check your username and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white">
            <GraduationCap size={34} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            School Learning Platform
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Sign in to continue learning and managing your school
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label htmlFor="username" className="mb-2 block text-sm font-medium text-slate-700">
              Username
            </label>
            <div className="flex items-center rounded-lg border px-3">
              <User size={18} className="text-slate-400" />
              <input
                id="username"
                name="username"
                autoComplete="username"
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="w-full p-3 outline-none"
                placeholder="Enter your username"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
              Password
            </label>
            <div className="flex items-center rounded-lg border px-3">
              <Lock size={18} className="text-slate-400" />
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full p-3 outline-none"
                placeholder="Enter your password"
              />
            </div>
          </div>

          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-8 text-center text-xs text-slate-400">
          Secure School Learning Platform
        </p>
      </div>
    </main>
  );
}
