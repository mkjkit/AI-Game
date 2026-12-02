
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/services/api";
import Sidebar from "@/components/layout/Sidebar";
import Topbar from "@/components/layout/Topbar";
import DashboardCard from "@/components/dashboard/DashboardCard";

import {
  CalendarDays,
  BookOpen,
  Users,
  GraduationCap,
  ClipboardCheck,
  UserCheck,
} from "lucide-react";

const modules = [
  {
    title: "Academic Sessions",
    description: "Create academic years, set dates and activate sessions.",
    icon: CalendarDays,
    href: "/school-admin/sessions",
  },
  {
    title: "Classes & Sections",
    description: "Create classes and manage sections and capacity.",
    icon: BookOpen,
    href: "/school-admin/classes",
  },
  {
    title: "Teacher Management",
    description: "Create teacher accounts and manage your teaching team.",
    icon: Users,
    href: "/school-admin/teachers",
  },
  {
    title: "Student Management",
    description: "Import student records and manage parent connections.",
    icon: GraduationCap,
    href: "/school-admin/students",
  },
  {
    title: "Student Enrollment",
    description: "Enroll students into academic sessions, classes and sections.",
    icon: ClipboardCheck,
    href: "/school-admin/enrollments",
  },
  {
    title: "Teacher Assignment",
    description: "Assign teachers to classes, sections and subjects.",
    icon: UserCheck,
    href: "/school-admin/teacher-assignments",
  },
];

export default function SchoolAdminDashboard() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = sessionStorage.getItem("access_token");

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
        setLoading(false);
      })
      .catch(() => {
        sessionStorage.clear();
        router.replace("/school-admin/login");
      });
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />

      <div className="min-w-0 flex-1">
        <Topbar username={username} />

        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900">
              Welcome back, {username}!
            </h1>
            <p className="mt-2 text-slate-500">
              Manage your school's academic activities from one place.
            </p>
          </div>

          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {modules.map((module) => (
              <DashboardCard key={module.title} {...module} />
            ))}
          </div>

          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-800">
              Getting Started
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Start by creating an academic session. Then configure
              classes, sections, teachers and student enrollments.
            </p>

            <button
              onClick={() => router.push("/school-admin/sessions")}
              className="mt-5 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Set Up Academic Session
            </button>
          </section>
        </main>
      </div>
    </div>
  );
}

