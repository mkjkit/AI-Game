"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, BookOpen, ChevronDown, GraduationCap, LayoutDashboard, LogOut, Menu, School, Shield, UserRound, Users, X } from "lucide-react";
import api from "@/services/api";

const navigation = [
  { label: "Dashboard", href: "/super-admin/dashboard", icon: LayoutDashboard },
  { label: "Learning Content", href: "/super-admin/content", icon: BookOpen },
  { label: "School management", href: "/super-admin/schools", icon: School },
  { label: "User management", href: "/super-admin/users", icon: Users },
];

type Props = { children: ReactNode; title: string; subtitle: string };

export default function SuperAdminShell({ children, title, subtitle }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [username, setUsername] = useState("Super Admin");
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api.get("/auth/me/").then(({ data }) => {
      if (active) setUsername(data.first_name ? `${data.first_name} ${data.last_name || ""}`.trim() : data.username || "Super Admin");
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  function logout() {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("refresh_token");
    router.replace("/super-admin/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {menuOpen && <button aria-label="Close navigation" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[270px] flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-5">
          <Link href="/super-admin/dashboard" className="flex items-center gap-3" onClick={() => setMenuOpen(false)}><span className="rounded-xl bg-blue-700 p-2 text-white"><GraduationCap size={23} /></span><span><span className="block text-sm font-semibold text-slate-900">Learning Platform</span><span className="block text-xs text-slate-500">Super Admin</span></span></Link>
          <button className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden" aria-label="Close navigation" onClick={() => setMenuOpen(false)}><X size={18} /></button>
        </div>
        <div className="px-4 pb-2 pt-5"><p className="px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">Platform</p></div>
        <nav aria-label="Super Admin navigation" className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">{navigation.map(({ label, href, icon: Icon }) => {
          const active = pathname === href;
          return <Link key={href} href={href} onClick={() => setMenuOpen(false)} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium ${active ? "bg-blue-50 text-blue-800" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}><Icon size={18} />{label}</Link>;
        })}</nav>
        <div className="border-t border-slate-100 p-3"><button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700"><LogOut size={18} />Sign out</button></div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7">
          <div className="flex items-center gap-3"><button onClick={() => setMenuOpen(true)} aria-label="Open navigation" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"><Menu size={20} /></button><div><h1 className="text-sm font-semibold text-slate-900 sm:text-base">{title}</h1><p className="hidden text-xs text-slate-500 sm:block">{subtitle}</p></div></div>
          <div className="flex items-center gap-2 sm:gap-4"><span className="hidden items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-[11px] font-medium text-blue-800 md:inline-flex"><Shield size={14} />Platform administrator</span><button type="button" aria-label="Notifications" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><Bell size={19} /></button><div className="relative"><button onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen} aria-label="Open profile menu" className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-800"><UserRound size={17} /></span><span className="hidden max-w-36 truncate text-left text-xs font-medium text-slate-700 sm:block">{username}</span><ChevronDown size={15} className="text-slate-400" /></button>{profileOpen && <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"><div className="border-b border-slate-100 px-3 py-2"><p className="truncate text-sm font-medium text-slate-800">{username}</p><p className="text-xs text-slate-500">Super Admin</p></div><button onClick={logout} className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-700 hover:bg-red-50"><LogOut size={16} />Sign out</button></div>}</div></div>
        </header>
        <main className="mx-auto max-w-[1500px] p-4 sm:p-7 xl:p-9">{children}</main>
      </div>
    </div>
  );
}
