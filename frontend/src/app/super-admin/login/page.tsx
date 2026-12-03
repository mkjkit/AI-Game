"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, GraduationCap, LockKeyhole, ShieldCheck, UserRound } from "lucide-react";
import api from "@/services/api";

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const tokenResponse = await api.post("/auth/token/", { username, password });
      const { access, refresh } = tokenResponse.data;
      const userResponse = await api.get("/auth/me/", {
        headers: { Authorization: `Bearer ${access}` },
      });

      if (userResponse.data.role !== "SUPER_ADMIN") {
        setError("This account does not have Super Admin access.");
        return;
      }

      sessionStorage.setItem("access_token", access);
      sessionStorage.setItem("refresh_token", refresh);
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(next?.startsWith("/super-admin/") ? next : "/super-admin/dashboard");
    } catch (requestError: any) {
      const status = requestError?.response?.status;
      setError(
        status === 401
          ? "The username or password is incorrect."
          : requestError?.response?.data?.detail || "Unable to sign in. Check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-[#102b4e] px-12 py-14 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div className="absolute -right-32 -top-28 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-16 -top-12 h-64 w-64 rounded-full border border-white/10" />
        <div className="relative flex items-center gap-3">
          <div className="rounded-xl bg-white/10 p-2.5"><GraduationCap size={28} /></div>
          <div><p className="font-semibold tracking-tight">School Learning Platform</p><p className="text-xs text-blue-200">Platform administration</p></div>
        </div>
        <div className="relative max-w-xl pb-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-blue-100"><ShieldCheck size={15} /> Secure administrator access</div>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">A clearer view of learning across every school.</h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-blue-100/75">Manage the platform, support school communities, and keep learning resources organized from one place.</p>
        </div>
        <p className="relative text-xs text-blue-100/50">Authorized platform administrators only</p>
      </section>

      <section className="flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-blue-700 p-2 text-white"><GraduationCap size={26} /></div>
            <div><p className="font-semibold text-slate-900">School Learning Platform</p><p className="text-xs text-slate-500">Super Admin</p></div>
          </div>
          <p className="text-sm font-semibold text-blue-700">SUPER ADMINISTRATION</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">Welcome back</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">Sign in with your platform administrator account.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="username">Username</label>
              <div className="relative">
                <UserRound aria-hidden="true" size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="username" name="username" autoComplete="username" required value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Enter your username" className="pl-11" />
              </div>
            </div>
            <div>
              <label htmlFor="password">Password</label>
              <div className="relative">
                <LockKeyhole aria-hidden="true" size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input id="password" name="password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" className="pl-11" />
              </div>
            </div>
            {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
            <button type="submit" disabled={loading} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60">
              {loading ? "Signing in…" : "Sign in securely"}{!loading && <ArrowRight size={17} />}
            </button>
          </form>
          <p className="mt-7 text-center text-xs text-slate-400">Your access is verified against your platform account.</p>
        </div>
      </section>
    </main>
  );
}
