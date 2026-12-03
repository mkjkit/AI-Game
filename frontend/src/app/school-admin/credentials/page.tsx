"use client";

import Link from "next/link";
import { ArrowRight, KeyRound, LockKeyhole, ShieldCheck } from "lucide-react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";

export default function StudentCredentialsPage() {
  return (
    <ProtectedRoute allowedRoles={["SCHOOL_ADMIN"]}>
      <div className="school-admin-modern flex min-h-screen bg-slate-50 font-sans">
        <Sidebar variant="dashboard" />

        <main className="min-w-0 flex-1">
          <Topbar variant="dashboard" />

          <div className="school-admin-content space-y-6">
            <div>
              <h1>Student Credentials</h1>
              <p className="mt-1 text-sm text-slate-500">
                Learn where to access the temporary sign-in details created during student import.
              </p>
            </div>

            <section className="max-w-3xl rounded-xl border bg-white p-6 shadow-sm">
              <div className="flex items-start gap-4">
                <span className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
                  <KeyRound size={21} />
                </span>
                <div>
                  <h2>Credentials are provided after CSV import</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                  When you import students, the result includes each new student’s username and temporary password. Newly created parent accounts are included too. Deliver those details securely from the import result.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-700" />
                  <p className="text-sm leading-6 text-slate-600">
                    Passwords are stored securely as hashes. The platform cannot show an existing password again after the import result is gone.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <LockKeyhole size={18} className="mt-0.5 shrink-0 text-slate-500" />
                  <p className="text-sm leading-6 text-slate-600">
                    Existing passwords cannot be retrieved, and password resets are not available from this page.
                  </p>
                </div>
              </div>

              <Link
                href="/school-admin/students"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
              >
                Go to student registration <ArrowRight size={16} />
              </Link>
            </section>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
