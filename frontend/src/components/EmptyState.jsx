export default function EmptyState({ icon: Icon, title, text, children }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
      {Icon && <Icon className="mx-auto text-ink-300" size={30} aria-hidden="true" />}
      <p className="mt-3 text-sm font-medium text-ink-900">{title}</p>
      {text && <p className="mx-auto mt-1 max-w-sm text-sm text-ink-700">{text}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
