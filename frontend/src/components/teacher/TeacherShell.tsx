"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, ChevronDown, GraduationCap, LayoutDashboard, LogOut, Menu, TrendingUp, UserRound, X } from "lucide-react";
import api from "@/services/api";

type Props = { children: ReactNode };

const navigation = [
  { label: "Dashboard", href: "/teacher/dashboard", icon: LayoutDashboard },
  { label: "My classes", href: "/teacher/dashboard#my-classes", icon: BookOpen },
  { label: "Student performance", href: "/teacher/dashboard#student-performance", icon: TrendingUp },
];

export default function TeacherShell({ children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [username, setUsername] = useState("Teacher");
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api.get("/auth/me/").then(({ data }) => {
      if (active) setUsername(data.first_name ? [data.first_name, data.last_name].filter(Boolean).join(" ") : data.username || "Teacher");
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  function logout() {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("refresh_token");
    router.replace("/login");
  }

  function navigate(href: string) {
    setMenuOpen(false);
    if (href.includes("#")) {
      const id = href.split("#")[1];
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      router.push(href);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {menuOpen && <button aria-label="Close navigation" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[270px] flex-col border-r border-slate-200 bg-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-5">
          <Link href="/teacher/dashboard" className="flex items-center gap-3" onClick={() => setMenuOpen(false)}>
            <span className="rounded-xl bg-blue-700 p-2 text-white"><GraduationCap size={23} /></span>
            <span><span className="block text-sm font-semibold text-slate-900">Learning Platform</span><span className="block text-xs text-slate-500">Teacher workspace</span></span>
          </Link>
          <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Close navigation" onClick={() => setMenuOpen(false)}><X size={18} /></button>
        </div>
        <div className="px-4 pb-2 pt-5"><p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Teaching</p></div>
        <nav aria-label="Teacher navigation" className="flex-1 space-y-1 px-3 pb-4">
          {navigation.map(({ label, href, icon: Icon }) => {
            const active = pathname === href.split("#")[0] && (href.endsWith("#my-classes") || href.endsWith("#student-performance") ? false : true);
            return <button key={href} type="button" onClick={() => navigate(href)} aria-current={active ? "page" : undefined} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium ${active ? "bg-blue-50 text-blue-800" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}><Icon size={18} />{label}</button>;
          })}
        </nav>
        <div className="border-t border-slate-100 p-3">
          <div className="relative mb-2">
            <button onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-slate-50">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-800"><UserRound size={17} /></span>
              <span className="min-w-0 flex-1 truncate text-xs font-medium text-slate-700">{username}</span><ChevronDown size={15} className="text-slate-400" />
            </button>
            {profileOpen && <div className="mb-2 rounded-lg border border-slate-200 bg-white p-1 shadow-sm"><button onClick={logout} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-700 hover:bg-red-50"><LogOut size={16} />Sign out</button></div>}
          </div>
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700"><LogOut size={18} />Sign out</button>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3">
            <button onClick={() => setMenuOpen(true)} aria-label="Open navigation" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"><Menu size={20} /></button>
            <div><h1 className="text-sm font-semibold text-slate-900 sm:text-base">Teacher dashboard</h1><p className="hidden text-xs text-slate-500 sm:block">Your classes, students and learning progress</p></div>
          </div>
          <span className="hidden rounded-full bg-blue-50 px-3 py-1.5 text-[11px] font-medium text-blue-800 sm:inline-flex">Teacher account</span>
        </header>
        <main className="mx-auto max-w-[1500px] p-4 sm:p-7 xl:p-9">{children}</main>
      </div>
    </div>
  );
}
