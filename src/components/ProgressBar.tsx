interface ProgressBarProps {
  value: number;
  label?: string;
}

export default function ProgressBar({ value, label }: ProgressBarProps) {
  const safeValue = Math.min(100, Math.max(0, value));
  return (
    <div>
      {label ? <div className="mb-2 flex justify-between text-sm text-slate-600">{label}</div> : null}
      <div className="h-3 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-control-500 to-signal transition-all"
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  );
}
