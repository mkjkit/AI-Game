import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, ShieldCheck } from "lucide-react";

const portals = [
  {
    title: "Student portal",
    description: "Open courses published for your grade and continue learning.",
    href: "/student/login",
    action: "Student sign in",
    icon: GraduationCap,
  },
  {
    title: "Super Admin portal",
    description: "Manage learning areas, courses, chapters, topics, and schools.",
    href: "/super-admin/login",
    action: "Admin sign in",
    icon: ShieldCheck,
  },
];

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-6 py-5">
          <span className="rounded-xl bg-blue-700 p-2.5 text-white"><BookOpen size={23} /></span>
          <div>
            <p className="font-semibold tracking-tight">School Learning Platform</p>
            <p className="text-sm text-slate-500">Learning and course management</p>
          </div>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 py-16">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">Welcome</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">Choose your learning portal</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">Sign in to open the pages available for your account.</p>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {portals.map(({ title, description, href, action, icon: Icon }) => (
            <Link key={href} href={href} className="group rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">
              <span className="inline-flex rounded-xl bg-blue-50 p-3 text-blue-700"><Icon size={24} /></span>
              <h2 className="mt-5 text-xl font-semibold">{title}</h2>
              <p className="mt-2 min-h-14 text-sm leading-6 text-slate-600">{description}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">{action}<ArrowRight size={16} className="transition group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
