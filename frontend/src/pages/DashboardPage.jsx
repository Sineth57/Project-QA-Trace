import { RefreshCw } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import ConnectionCard from '../components/ConnectionCard.jsx';
import { useHealth } from '../hooks/useHealth.js';

export default function DashboardPage() {
  const { health, loading, error, reload } = useHealth();

  const apiState = loading ? 'loading' : health ? 'ok' : 'error';
  let dbState = 'loading';
  let dbDetail = null;
  if (!loading) {
    if (!health) {
      dbState = 'error';
      dbDetail = 'Unknown, because the backend is not reachable.';
    } else if (health.databaseMessage && health.database === 'ok') {
      dbState = 'warn';
      dbDetail = health.databaseMessage;
    } else if (health.database === 'ok') {
      dbState = 'ok';
      dbDetail = 'PostgreSQL answered the test query.';
    } else {
      dbState = 'error';
      dbDetail = health.databaseMessage;
    }
  }

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Real coverage numbers appear here as we build each phase. For now, this page checks that the foundation works."
      >
        <button
          type="button"
          onClick={reload}
          className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50"
        >
          <RefreshCw size={16} aria-hidden="true" /> Check again
        </button>
      </PageHeader>

      <section aria-labelledby="conn-heading">
        <h2 id="conn-heading" className="mb-3 text-sm font-semibold text-ink-700">
          System connections
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <ConnectionCard
            title="Backend API"
            state={apiState}
            detail={error || (health ? 'Express server responded on /api/health.' : null)}
          />
          <ConnectionCard title="PostgreSQL database" state={dbState} detail={dbDetail} />
        </div>
      </section>

      <section aria-labelledby="stats-heading" className="mt-8">
        <h2 id="stats-heading" className="mb-3 text-sm font-semibold text-ink-700">
          Live data
        </h2>
        <div className="max-w-xs rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-sm text-ink-700">Total projects</p>
          <p className="mt-1 text-3xl font-semibold text-ink-900">
            {health && health.totalProjects !== null ? health.totalProjects : '–'}
          </p>
          <p className="mt-2 text-xs text-ink-700">Counted from the database.</p>
        </div>
        <p className="mt-4 max-w-xl text-sm text-ink-700">
          Stories, acceptance criteria, test cases and coverage figures will be added after the
          database tables for them exist (Phase 2 and Phase 3).
        </p>
      </section>
    </>
  );
}
