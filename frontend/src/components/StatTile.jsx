export default function StatTile({ label, value, hint, tone = 'text-ink-900' }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-sm text-ink-700">{label}</p>
      <p className={`mt-1 text-3xl font-semibold ${tone}`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-700">{hint}</p>}
    </div>
  );
}
