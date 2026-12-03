
import Link from "next/link";
import { LucideIcon, ArrowUpRight } from "lucide-react";

interface DashboardCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
}

export default function DashboardCard({
  title,
  description,
  icon: Icon,
  href,
}: DashboardCardProps) {
  return (
    <Link
      href={href}
      className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-100/70 transition-colors hover:border-blue-200 hover:bg-blue-50/20 sm:p-6"
    >
      <div className="mb-5 flex items-center justify-between">
        <div className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
          <Icon size={20} />
        </div>
        <ArrowUpRight
          size={20}
          className="text-slate-400 transition-colors group-hover:text-blue-700"
        />
      </div>

      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-[13px] leading-6 text-slate-500">
        {description}
      </p>

      <p className="mt-5 text-xs font-semibold text-blue-800">
        Manage module <span aria-hidden="true">→</span>
      </p>
    </Link>
  );
}
