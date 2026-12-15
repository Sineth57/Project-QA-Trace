import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { coverageApi } from '../services/coverageApi.js';
import { getErrorMessage } from '../utils/errors.js';

// Shows which acceptance criteria a test case covers, and lets you add or remove links.
export default function LinkedCriteriaSection({ testCaseId, storyId }) {
  const [links, setLinks] = useState(null);
  const [choice, setChoice] = useState('');
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLinks(await coverageApi.testCaseLinks(testCaseId));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [testCaseId]);

  useEffect(() => { load(); }, [load]);

  async function change(action) {
    setError(null);
    try {
      await action();
      setChoice('');
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <section aria-labelledby="linked-heading" className="mb-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="linked-heading" className="text-sm font-semibold text-ink-700">Acceptance criteria covered ({links ? links.linked.length : '...'})</h2>
        <Link to={`/coverage?storyId=${storyId}`} className="text-sm text-trace-dark hover:underline">Open matrix</Link>
      </div>
      {error && <p role="alert" className="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
      {links && (
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          {links.linked.length === 0 ? (
            <p className="text-sm text-amber-800">This test case is not linked to any acceptance criterion yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {links.linked.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3">
                  <span><span className="font-mono text-xs">{c.code}</span> {c.title}</span>
                  <button type="button" aria-label={`Unlink ${c.code}`} onClick={() => change(() => coverageApi.unlink(c.id, testCaseId))} className="rounded p-1.5 text-red-700 hover:bg-red-50"><X size={16} aria-hidden="true" /></button>
                </li>
              ))}
            </ul>
          )}
          {links.available.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
              <label htmlFor="link-choice" className="text-sm font-medium">Link to criterion</label>
              <select id="link-choice" value={choice} onChange={(e) => setChoice(e.target.value)} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm">
                <option value="">Choose...</option>
                {links.available.map((c) => <option key={c.id} value={c.id}>{c.code} - {c.title}</option>)}
              </select>
              <button type="button" disabled={!choice} onClick={() => change(() => coverageApi.link(Number(choice), testCaseId))} className="rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark disabled:opacity-60">Link</button>
            </div>
          )}
          {links.available.length === 0 && links.linked.length === 0 && (
            <p className="mt-2 text-xs text-ink-700">The story has no acceptance criteria yet. Add some on the story page.</p>
          )}
        </div>
      )}
    </section>
  );
}
