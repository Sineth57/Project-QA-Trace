import { CheckCircle2, XCircle, AlertTriangle, Loader2 } from 'lucide-react';

const styles = {
  ok: { icon: CheckCircle2, cls: 'bg-trace-soft text-trace-dark', label: 'Connected' },
  error: { icon: XCircle, cls: 'bg-red-100 text-red-800', label: 'Not connected' },
  warn: { icon: AlertTriangle, cls: 'bg-amber-100 text-amber-800', label: 'Needs setup' },
  loading: { icon: Loader2, cls: 'bg-slate-100 text-slate-700', label: 'Checking...' },
};

export default function StatusPill({ state, label }) {
  const { icon: Icon, cls, label: defaultLabel } = styles[state] || styles.loading;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>
      <Icon size={14} className={state === 'loading' ? 'animate-spin' : ''} aria-hidden="true" />
      {label || defaultLabel}
    </span>
  );
}
