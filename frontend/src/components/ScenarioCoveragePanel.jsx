import { useState } from 'react';
import Badge from './Badge.jsx';
import ScenarioCategoriesModal from './ScenarioCategoriesModal.jsx';
import { testTypes } from '../utils/labels.js';

const labelOf = (value) => testTypes.find((t) => t.value === value)?.label || value;

// Scenario coverage of one story: for each criterion, which chosen categories are covered or missing.
export default function ScenarioCoveragePanel({ data, onChanged }) {
  const [editing, setEditing] = useState(null);
  const { totals, criteria } = data;

  if (criteria.length === 0) return null;

  return (
    <div>
      <p className="mb-3 text-xs text-ink-700">
        Scenario coverage of this story: <strong>{totals.scenarioCoverage === null ? '-' : `${totals.scenarioCoverage}%`}</strong>
        {' '}({totals.coveredCategories} of {totals.applicableCategories} chosen categories covered; {totals.notAssessed} criteria not assessed yet).
        Green = covered by an approved test case, red = still missing.
      </p>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-ink-700">
            <tr>
              <th className="px-4 py-3 font-medium">Criterion</th>
              <th className="px-4 py-3 font-medium">Scenario categories that apply</th>
              <th className="px-4 py-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((c) => (
              <tr key={c.id} className="border-b border-slate-100 align-top last:border-0">
                <td className="px-4 py-3"><span className="font-mono text-xs">{c.code}</span> {c.title}</td>
                <td className="px-4 py-3">
                  {!c.assessed ? (
                    <Badge tone="grey">Not assessed</Badge>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {c.covered.map((t) => <Badge key={t} tone="green">{labelOf(t)}: covered</Badge>)}
                      {c.missing.map((t) => <Badge key={t} tone="red">{labelOf(t)}: missing</Badge>)}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => setEditing(c)} className="text-trace-dark hover:underline">
                    {c.assessed ? 'Edit categories' : 'Choose categories'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <ScenarioCategoriesModal
          criterion={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            onChanged();
          }}
        />
      )}
    </div>
  );
}
