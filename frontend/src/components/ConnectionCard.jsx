import StatusPill from './StatusPill.jsx';

export default function ConnectionCard({ title, state, detail }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium text-ink-900">{title}</h3>
        <StatusPill state={state} />
      </div>
      {detail && <p className="mt-2 text-sm text-ink-700">{detail}</p>}
    </div>
  );
}
