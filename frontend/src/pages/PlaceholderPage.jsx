import { Hammer } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';

export default function PlaceholderPage({ title, phase }) {
  return (
    <>
      <PageHeader title={title} />
      <div className="max-w-xl rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
        <Hammer className="mx-auto text-ink-300" size={28} aria-hidden="true" />
        <p className="mt-3 text-sm font-medium text-ink-900">
          {phase ? 'This page is not built yet.' : 'This page does not exist.'}
        </p>
        {phase && <p className="mt-1 text-sm text-ink-700">It is planned for Phase {phase}.</p>}
      </div>
    </>
  );
}
