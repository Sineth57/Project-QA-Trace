// Shows a percentage as a bar. value = null means "no criteria yet".
export default function PercentBar({ value }) {
  if (value === null) return <span className="text-xs text-ink-700">No criteria</span>;
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200" role="img" aria-label={`${value} percent`}>
        <div className="h-full bg-trace" style={{ width: `${value}%` }} />
      </div>
      <span className="text-xs font-medium">{value}%</span>
    </div>
  );
}
