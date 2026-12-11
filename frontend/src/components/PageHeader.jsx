export default function PageHeader({ title, subtitle, children }) {
  return (
    <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-ink-900">{title}</h1>
        {subtitle && <p className="mt-1 max-w-xl text-sm text-ink-700">{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}
