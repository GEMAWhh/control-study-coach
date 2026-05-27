import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  hint: string;
  icon: LucideIcon;
  tone?: 'blue' | 'green' | 'amber' | 'red';
}

const toneMap = {
  blue: 'bg-control-50 text-control-700',
  green: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  red: 'bg-red-50 text-red-700',
};

export default function StatCard({ title, value, hint, icon: Icon, tone = 'blue' }: StatCardProps) {
  return (
    <section className="card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-semibold text-slate-950">{value}</p>
          <p className="mt-2 text-sm text-slate-500">{hint}</p>
        </div>
        <div className={`rounded-lg p-3 ${toneMap[tone]}`}>
          <Icon size={22} />
        </div>
      </div>
    </section>
  );
}
