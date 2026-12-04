import Link from "next/link";
import {
  ArrowRight,
  Atom,
  BookOpen,
  BrainCircuit,
  ChartNoAxesCombined,
  CheckCircle2,
  GraduationCap,
  Lightbulb,
  LockKeyhole,
  Play,
  School,
  ShieldCheck,
  Sparkles,
  Users,
  WandSparkles,
} from "lucide-react";

const portals = [
  {
    title: "Student",
    description: "Explore chapters, play learning games and build confidence through practice.",
    href: "/student/login",
    action: "Start learning",
    icon: GraduationCap,
    tone: "bg-sky-50 text-sky-700",
  },
  {
    title: "Teacher",
    description: "Guide your classes, follow student progress and make learning visible.",
    href: "/login",
    action: "Teacher sign in",
    icon: BookOpen,
    tone: "bg-violet-50 text-violet-700",
  },
  {
    title: "School Admin",
    description: "Organise your school, academic sessions, classes, teachers and students.",
    href: "/school-admin/login",
    action: "Manage school",
    icon: School,
    tone: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Parent",
    description: "Stay connected with your child's learning journey and progress.",
    href: "/login",
    action: "Parent sign in",
    icon: Users,
    tone: "bg-amber-50 text-amber-700",
  },
  {
    title: "Super Admin",
    description: "Oversee schools, platform access and learning content in one place.",
    href: "/super-admin/login",
    action: "Platform access",
    icon: ShieldCheck,
    tone: "bg-rose-50 text-rose-700",
  },
];

const highlights = [
  { icon: BrainCircuit, title: "Learn by doing", text: "Turn ideas into understanding with interactive practice." },
  { icon: WandSparkles, title: "Playful learning", text: "Explore concepts through activities, challenges and games." },
  { icon: ChartNoAxesCombined, title: "See the progress", text: "Bring learning activity and performance into clearer view." },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f9fc] text-slate-900">
      <header className="relative z-10 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="flex items-center gap-3 text-slate-900 no-underline">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#173b68] text-white shadow-lg shadow-blue-950/15">
              <GraduationCap size={25} />
            </span>
            <span>
              <span className="block text-[15px] font-bold tracking-tight">School Learning Platform</span>
              <span className="block text-[11px] font-medium tracking-wide text-slate-500">DISCOVER · LEARN · GROW</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#experience" className="text-sm font-medium text-slate-600 no-underline hover:text-blue-700">The experience</a>
            <a href="#portals" className="text-sm font-medium text-slate-600 no-underline hover:text-blue-700">Portals</a>
          </nav>
          <Link href="/student/login" className="inline-flex items-center gap-2 rounded-full bg-[#173b68] px-4 py-2.5 text-sm font-semibold text-white no-underline shadow-sm transition hover:bg-blue-900">
            Student sign in <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      <section className="relative isolate">
        <div className="pointer-events-none absolute -right-40 -top-32 -z-10 h-[34rem] w-[34rem] rounded-full bg-sky-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -left-40 top-40 -z-10 h-80 w-80 rounded-full bg-violet-200/40 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-16 sm:px-8 sm:pt-24 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/80 px-3.5 py-2 text-xs font-semibold text-blue-800 shadow-sm">
              <Sparkles size={15} /> A more engaging way to learn
            </div>
            <h1 className="mt-7 max-w-2xl text-4xl font-bold leading-[1.08] tracking-[-0.045em] text-[#142c49] sm:text-5xl lg:text-[4.15rem]">
              Make every lesson a <span className="text-blue-700">new discovery.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              A connected learning space where students explore ideas, teachers guide progress, and schools bring learning together.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/student/login" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#173b68] px-6 py-3.5 text-sm font-semibold text-white no-underline shadow-lg shadow-blue-950/15 transition hover:-translate-y-0.5 hover:bg-blue-900">
                Explore student learning <ArrowRight size={17} />
              </Link>
              <a href="#portals" className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 no-underline transition hover:border-blue-300 hover:text-blue-800">
                Choose your portal
              </a>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-600" /> Interactive activities</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-600" /> Progress tracking</span>
              <span className="inline-flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-600" /> Connected school community</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-sky-200/70 via-violet-100/70 to-amber-100/70 blur-xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white p-5 shadow-[0_28px_80px_-35px_rgba(25,55,95,0.35)] sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">Learning playground</p>
                  <p className="mt-1 text-lg font-bold tracking-tight text-slate-900">Curiosity in action</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">Explore mode</span>
              </div>
              <div className="relative mt-5 overflow-hidden rounded-2xl bg-[#132f52] p-6 text-white sm:p-8">
                <div className="absolute -right-8 -top-10 h-48 w-48 rounded-full border border-white/10" />
                <div className="absolute -right-1 top-7 h-32 w-32 rounded-full border border-white/10" />
                <div className="relative">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-amber-300"><Atom size={31} /></div>
                  <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-sky-200">Think · Try · Understand</p>
                  <p className="mt-2 max-w-xs text-2xl font-bold leading-tight sm:text-3xl">Big ideas begin with small experiments.</p>
                  <div className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#173b68]"><Play size={15} fill="currentColor" /> Try an activity</div>
                </div>
                <div className="absolute bottom-5 right-5 hidden h-20 w-20 items-center justify-center rounded-full bg-amber-300 text-[#173b68] sm:flex"><Lightbulb size={36} /></div>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-sky-50 p-3"><BookOpen size={19} className="text-sky-700" /><p className="mt-2 text-xs font-bold text-slate-800">Explore</p><p className="mt-0.5 text-[11px] text-slate-500">New concepts</p></div>
                <div className="rounded-xl bg-violet-50 p-3"><WandSparkles size={19} className="text-violet-700" /><p className="mt-2 text-xs font-bold text-slate-800">Practice</p><p className="mt-0.5 text-[11px] text-slate-500">Learn by doing</p></div>
                <div className="rounded-xl bg-amber-50 p-3"><ChartNoAxesCombined size={19} className="text-amber-700" /><p className="mt-2 text-xs font-bold text-slate-800">Progress</p><p className="mt-0.5 text-[11px] text-slate-500">Keep growing</p></div>
              </div>
            </div>
            <div className="absolute -left-5 top-24 hidden items-center gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-lg sm:flex"><Sparkles size={16} className="text-amber-500" /> Stay curious</div>
            <div className="absolute -right-4 bottom-12 hidden items-center gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 shadow-lg sm:flex"><LockKeyhole size={15} className="text-emerald-600" /> Role-based access</div>
          </div>
        </div>
      </section>

      <section id="experience" className="border-y border-slate-200/80 bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">A connected experience</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#142c49] sm:text-4xl">Learning that moves everyone forward.</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">Bring interactive learning, classroom guidance and school operations into one connected platform.</p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {highlights.map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-2xl border border-slate-200 bg-[#fbfcfe] p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-950/5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><Icon size={23} /></span>
                <h3 className="mt-5 text-lg font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="portals" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">Your space starts here</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#142c49] sm:text-4xl">Choose your portal.</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">Sign in to the space designed for your role in the learning community.</p>
            </div>
            <span className="text-sm font-medium text-slate-500">One platform · Five connected roles</span>
          </div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {portals.map(({ title, description, href, action, icon: Icon, tone }) => (
              <Link key={title} href={href} className="group flex min-h-56 flex-col rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 no-underline shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-950/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2">
                <div className="flex items-start justify-between">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}><Icon size={24} /></span>
                  <ArrowRight size={19} className="mt-1 text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-700" />
                </div>
                <h3 className="mt-5 text-lg font-bold">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{description}</p>
                <span className="mt-5 text-sm font-semibold text-blue-700">{action}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div className="flex items-center gap-2 font-semibold text-slate-700"><GraduationCap size={18} className="text-blue-700" /> School Learning Platform</div>
          <p>Learn with curiosity. Grow with confidence.</p>
          <p>© {new Date().getFullYear()} School Learning Platform</p>
        </div>
      </footer>
    </main>
  );
}
