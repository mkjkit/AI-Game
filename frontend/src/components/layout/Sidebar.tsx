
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

export default function Sidebar({ variant = "default" }: { variant?: "default" | "dashboard" }) {
  const modern = variant === "dashboard";
  const pathname = usePathname();
  const router = useRouter();

  const logout = () => {
    sessionStorage.clear();
    router.replace("/school-admin/login");
  };

  return (
    <aside className={`flex min-h-screen shrink-0 flex-col border-r ${modern ? "w-[270px] border-slate-200 bg-white text-slate-900 max-lg:w-[72px]" : "w-64 border-slate-800 bg-slate-950 text-white"}`}>
      <div className={`flex items-center gap-3 border-b ${modern ? "h-[76px] border-slate-100 px-5 max-lg:justify-center max-lg:px-2" : "border-slate-800 px-6 py-6"}`}>
        <span className={`rounded-xl ${modern ? "bg-blue-700 p-2 text-white" : "text-blue-400"}`}><GraduationCap size={modern ? 24 : 32} /></span>
        <div className={modern ? "max-lg:hidden" : ""}>
          <h1 className={modern ? "text-sm font-semibold tracking-tight" : "text-lg font-bold"}>School Portal</h1>
          <p className={`text-xs ${modern ? "text-slate-500" : "text-slate-400"}`}>{modern ? "School administration" : "Administration"}</p>
        </div>
      </div>

      {modern && <div className="px-4 pb-2 pt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400 max-lg:hidden">Manage school</div>}
      <nav aria-label="School administration navigation" className={`flex-1 space-y-1 px-3 ${modern ? "pb-4 pt-1 max-lg:px-2" : "py-6"}`}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg transition ${modern ? "px-3 py-2.5 text-[13px] font-medium max-lg:justify-center max-lg:px-0" : "px-4 py-3 text-sm"} ${
                active
                  ? modern ? "bg-blue-50 text-blue-800" : "bg-blue-600 text-white"
                  : modern ? "text-slate-600 hover:bg-slate-50 hover:text-slate-900" : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
              title={modern ? item.name : undefined}
            >
              <Icon size={19} />
              <span className={modern ? "max-lg:hidden" : ""}>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className={`border-t ${modern ? "border-slate-100 p-3 max-lg:px-2" : "border-slate-800 p-4"}`}>
        <button
          onClick={logout}
          className={`flex w-full items-center gap-3 rounded-lg ${modern ? "px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700 max-lg:justify-center max-lg:px-0" : "px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 hover:text-white"}`}
        >
          <LogOut size={19} />
          <span className={modern ? "max-lg:hidden" : ""}>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
