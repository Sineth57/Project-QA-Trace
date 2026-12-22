import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import OptionBadge from './OptionBadge.jsx';
import { coverageStatuses, testReviewStatuses } from '../utils/labels.js';

// Rows = acceptance criteria, columns = test cases. A ticked box = linked.
export default function TraceabilityMatrix({ matrix, busyKey, onToggle, onOverride }) {
  const [search, setSearch] = useState('');
  const [onlyGaps, setOnlyGaps] = useState(false);

  const linkSet = useMemo(() => new Set(matrix.links.map((l) => `${l.criterionId}-${l.testCaseId}`)), [matrix.links]);
  const linkedTestCaseIds = useMemo(() => new Set(matrix.links.map((l) => l.testCaseId)), [matrix.links]);

  const rows = matrix.criteria.filter((c) => {
    if (onlyGaps && c.status === 'COVERED') return false;
    const q = search.trim().toLowerCase();
    return !q || c.code.toLowerCase().includes(q) || c.title.toLowerCase().includes(q);
  });

  if (matrix.criteria.length === 0 || matrix.testCases.length === 0) {
    return (
      <p className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-sm text-ink-700">
        {matrix.criteria.length === 0
          ? 'This story has no acceptance criteria yet. Add them on the story page, then come back to link test cases.'
          : 'This story has no test cases yet. Add or import some, then come back to link them.'}
      </p>
    );
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-2.5 text-ink-300" aria-hidden="true" />
          <input type="search" aria-label="Search criteria in the matrix" placeholder="Search criteria" value={search} onChange={(e) => setSearch(e.target.value)} className="w-56 rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={onlyGaps} onChange={(e) => setOnlyGaps(e.target.checked)} /> Only criteria that are not covered
        </label>
        <p className="text-xs text-ink-700">Tick a box to link a test case to a criterion. Untick to remove the link.</p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="sticky left-0 z-10 min-w-64 bg-slate-50 px-4 py-3 font-medium text-ink-700">Acceptance criterion</th>
              {matrix.testCases.map((t) => (
                <th key={t.id} className="min-w-28 px-3 py-3 text-center font-medium align-bottom">
                  <Link to={`/test-cases/${t.id}`} title={t.scenario} className="font-mono text-xs text-trace-dark hover:underline">{t.code}</Link>
                  <div className="mt-1"><OptionBadge options={testReviewStatuses} value={t.reviewStatus} /></div>
                  {!linkedTestCaseIds.has(t.id) && <p className="mt-1 text-xs font-normal text-amber-800">Not linked</p>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={matrix.testCases.length + 1} className="px-4 py-6 text-center text-sm text-ink-700">No criteria match the filters.</td></tr>
            )}
            {rows.map((c) => (
              <tr key={c.id} className="border-b border-slate-100 last:border-0">
                <td className="sticky left-0 z-10 bg-white px-4 py-3">
                  <span className="font-mono text-xs">{c.code}</span> <span>{c.title}</span>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <OptionBadge options={coverageStatuses} value={c.status} />
                    {c.isOverridden && <span className="text-xs font-medium text-sky-800" title={c.coverageOverrideReason}>Manual override</span>}
                    <button type="button" onClick={() => onOverride(c)} className="text-xs text-trace-dark hover:underline">{c.isOverridden ? 'Review override' : 'Override'}</button>
                  </div>
                </td>
                {matrix.testCases.map((t) => {
                  const key = `${c.id}-${t.id}`;
                  return (
                    <td key={t.id} className="px-3 py-3 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Link ${c.code} with ${t.code}`}
                        checked={linkSet.has(key)}
                        disabled={busyKey === key}
                        onChange={(e) => onToggle(c, t, e.target.checked)}
                        className="h-4 w-4 cursor-pointer accent-teal-700"
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
