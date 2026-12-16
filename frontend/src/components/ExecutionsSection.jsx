import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import OptionBadge from './OptionBadge.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { executionsApi } from '../services/executionsApi.js';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';
import { formatDate } from '../utils/format.js';
import { executionResults } from '../utils/labels.js';

const today = () => new Date().toISOString().slice(0, 10);
const inputClass = 'rounded-md border border-slate-300 bg-white px-3 py-2 text-sm';

// Log and review the runs of one test case.
export default function ExecutionsSection({ testCaseId, isApproved }) {
  const [runs, setRuns] = useState(null);
  const [form, setForm] = useState({ result: 'PASSED', executedAt: today(), notes: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setRuns(await executionsApi.list(testCaseId));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [testCaseId]);

  useEffect(() => { load(); }, [load]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFieldErrors({});
    try {
      await executionsApi.create(testCaseId, { ...form, executedAt: form.executedAt || undefined });
      setForm((f) => ({ ...f, notes: '' }));
      await load();
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    setDeleteBusy(true);
    try {
      await executionsApi.remove(deleting.id);
      setDeleting(null);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
      setDeleting(null);
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <section aria-labelledby="exec-heading" className="mb-6">
      <h2 id="exec-heading" className="mb-3 text-sm font-semibold text-ink-700">Executions ({runs ? runs.length : '...'})</h2>
      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="exec-result" className="block text-sm font-medium">Result</label>
            <select id="exec-result" className={`${inputClass} mt-1`} value={form.result} onChange={(e) => setForm((f) => ({ ...f, result: e.target.value }))}>
              {executionResults.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="exec-date" className="block text-sm font-medium">Date</label>
            <input id="exec-date" type="date" max={today()} className={`${inputClass} mt-1`} value={form.executedAt} onChange={(e) => setForm((f) => ({ ...f, executedAt: e.target.value }))} />
            {fieldErrors.executedAt && <p className="mt-1 text-xs text-red-700">{fieldErrors.executedAt}</p>}
          </div>
          <div className="min-w-48 flex-1">
            <label htmlFor="exec-notes" className="block text-sm font-medium">Notes (optional)</label>
            <input id="exec-notes" className={`${inputClass} mt-1 w-full`} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} maxLength={2000} />
          </div>
          <button type="submit" disabled={saving} className="rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark disabled:opacity-60">
            {saving ? 'Saving...' : 'Log execution'}
          </button>
        </form>
        {!isApproved && <p className="mt-3 text-xs text-ink-700">This test case is not approved, so its runs do not count towards execution coverage yet.</p>}
        {error && <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}

        {runs && runs.length > 0 && (
          <table className="mt-4 w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-ink-700">
              <tr>
                <th className="py-2 pr-4 font-medium">Date</th>
                <th className="py-2 pr-4 font-medium">Result</th>
                <th className="py-2 pr-4 font-medium">Notes</th>
                <th className="py-2 text-right font-medium"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id} className="border-b border-slate-100 last:border-0">
                  <td className="py-2 pr-4 whitespace-nowrap">{formatDate(r.executedAt)}</td>
                  <td className="py-2 pr-4"><OptionBadge options={executionResults} value={r.result} /></td>
                  <td className="py-2 pr-4">{r.notes || <span className="text-ink-300">-</span>}</td>
                  <td className="py-2 text-right">
                    <button type="button" aria-label={`Delete run of ${formatDate(r.executedAt)}`} onClick={() => setDeleting(r)} className="rounded p-1.5 text-red-700 hover:bg-red-50"><Trash2 size={16} aria-hidden="true" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {runs && runs.length === 0 && <p className="mt-4 text-sm text-ink-700">No runs logged yet.</p>}
      </div>

      {deleting && (
        <ConfirmDialog title="Delete this run?" confirmLabel="Delete run" busy={deleteBusy} onConfirm={confirmDelete} onCancel={() => setDeleting(null)}>
          <p>The run of {formatDate(deleting.executedAt)} ({deleting.result.toLowerCase()}) will be removed. This changes your execution coverage.</p>
        </ConfirmDialog>
      )}
    </section>
  );
}
