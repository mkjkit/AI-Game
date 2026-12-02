
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  Users,
  GraduationCap,
  ClipboardCheck,
  UserCheck,
  KeyRound,
  LogOut,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", href: "/school-admin/dashboard", icon: LayoutDashboard },
  { name: "Academic Sessions", href: "/school-admin/sessions", icon: CalendarDays },
  { name: "Classes & Sections", href: "/school-admin/classes", icon: BookOpen },
  { name: "Teachers", href: "/school-admin/teachers", icon: Users },
  { name: "Students", href: "/school-admin/students", icon: GraduationCap },
  { name: "Student Credentials", href: "/school-admin/credentials", icon: KeyRound,},
  { name: "Enrollments", href: "/school-admin/enrollments", icon: ClipboardCheck },
  { name: "Teacher Assignments", href: "/school-admin/teacher-assignments", icon: UserCheck },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const logout = () => {
    sessionStorage.clear();
    router.replace("/school-admin/login");
  };

  return (
    <aside className="flex w-64 min-h-screen flex-col bg-slate-950 text-white">
      <div className="flex items-center gap-3 border-b border-slate-800 px-6 py-6">
        <GraduationCap size={32} className="text-blue-400" />
        <div>
          <h1 className="font-bold text-lg">School Portal</h1>
          <p className="text-xs text-slate-400">Administration</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition ${
                active
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <Icon size={19} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-4">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <LogOut size={19} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
