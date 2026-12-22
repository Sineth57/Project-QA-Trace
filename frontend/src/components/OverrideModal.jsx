import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import OptionBadge from './OptionBadge.jsx';
import { coverageApi } from '../services/coverageApi.js';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';
import { formatDate } from '../utils/format.js';
import { coverageStatuses } from '../utils/labels.js';

const inputClass = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-trace';
const Status = ({ value }) => (value ? <OptionBadge options={coverageStatuses} value={value} /> : <span className="text-xs text-ink-700">none</span>);

// Lets QA replace the calculated coverage status by hand. A reason is always required.
export default function OverrideModal({ criterion, onClose, onSaved }) {
  const firstChoice = coverageStatuses.find((s) => s.value !== criterion.calculatedStatus)?.value;
  const [status, setStatus] = useState(criterion.coverageOverride ?? firstChoice);
  const [reason, setReason] = useState('');
  const [history, setHistory] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    coverageApi.overrideHistory(criterion.id).then(setHistory).catch(() => setHistory([]));
  }, [criterion.id]);

  async function save(newStatus) {
    setSaving(true);
    setError(null);
    setFieldErrors({});
    try {
      await coverageApi.setOverride(criterion.id, newStatus, reason);
      onSaved();
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Modal title={`Coverage status of ${criterion.code}`} onClose={onClose} width="max-w-xl">
      <p className="text-sm">{criterion.title}</p>

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-ink-700">Calculated by QA Trace</dt>
          <dd className="mt-1"><Status value={criterion.calculatedStatus} /></dd>
        </div>
        <div>
          <dt className="text-ink-700">Manual override</dt>
          <dd className="mt-1"><Status value={criterion.coverageOverride} /></dd>
        </div>
      </dl>
      {criterion.coverageOverrideReason && (
        <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-sm"><span className="text-ink-700">Current reason:</span> {criterion.coverageOverrideReason}</p>
      )}

      <div className="mt-5 space-y-3">
        <div>
          <label htmlFor="override-status" className="text-sm font-medium">Set status to</label>
          <select id="override-status" className={inputClass} value={status} onChange={(e) => setStatus(e.target.value)}>
            {coverageStatuses.filter((s) => s.value !== criterion.calculatedStatus).map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="override-reason" className="text-sm font-medium">Reason (required)</label>
          <textarea id="override-reason" className={inputClass} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why does this status differ from what QA Trace calculated?" maxLength={1000} />
          {fieldErrors.reason && <p className="mt-1 text-xs text-red-700">{fieldErrors.reason}</p>}
        </div>
        <p className="text-xs text-ink-700">An override changes the status shown, but not the requirement coverage percentage, which only counts approved linked test cases.</p>
      </div>

      {error && !fieldErrors.reason && <p role="alert" className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}

      <div className="mt-5 flex flex-wrap justify-between gap-2">
        <div>
          {criterion.isOverridden && (
            <button type="button" onClick={() => save(null)} disabled={saving} className="rounded-md border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60">Remove override</button>
          )}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50">Cancel</button>
          <button type="button" onClick={() => save(status)} disabled={saving} className="rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark disabled:opacity-60">{saving ? 'Saving...' : 'Save override'}</button>
        </div>
      </div>

      <section aria-labelledby="history-heading" className="mt-6 border-t border-slate-200 pt-4">
        <h3 id="history-heading" className="text-sm font-semibold text-ink-700">History</h3>
        {history === null && <p className="mt-2 text-sm text-ink-700">Loading...</p>}
        {history && history.length === 0 && <p className="mt-2 text-sm text-ink-700">No overrides have been made for this criterion.</p>}
        {history && history.length > 0 && (
          <ul className="mt-2 space-y-3 text-sm">
            {history.map((h) => (
              <li key={h.id} className="rounded-md border border-slate-200 p-3">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-ink-700">{formatDate(h.createdAt)}</span>
                  <Status value={h.previousOverride} /> <span aria-hidden="true">&rarr;</span> {h.newOverride ? <Status value={h.newOverride} /> : <span className="text-xs font-medium">override removed</span>}
                </p>
                <p className="mt-1 text-xs text-ink-700">Calculated at that time: {coverageStatuses.find((s) => s.value === h.calculatedStatus)?.label}</p>
                {h.reason && <p className="mt-1">{h.reason}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </Modal>
  );
}
