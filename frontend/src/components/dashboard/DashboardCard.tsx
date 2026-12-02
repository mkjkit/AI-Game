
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
      className="group rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
    >
      <div className="mb-5 flex items-center justify-between">
        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
          <Icon size={25} />
        </div>
        <ArrowUpRight
          size={20}
          className="text-slate-400 group-hover:text-blue-600"
        />
      </div>

      <h3 className="font-semibold text-slate-800">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-500">
        {description}
      </p>

      <p className="mt-5 text-sm font-semibold text-blue-600">
        Manage →
      </p>
    </Link>
  );
}
