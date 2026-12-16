import { useState } from 'react';
import Modal from './Modal.jsx';
import { coverageApi } from '../services/coverageApi.js';
import { getErrorMessage } from '../utils/errors.js';
import { testTypes } from '../utils/labels.js';

// QA ticks which kinds of tests this requirement should have.
export default function ScenarioCategoriesModal({ criterion, onClose, onSaved }) {
  const [selected, setSelected] = useState(criterion.applicable);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const toggle = (value) => setSelected((sel) => (sel.includes(value) ? sel.filter((v) => v !== value) : [...sel, value]));

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      await coverageApi.setScenarioCategories(criterion.id, selected);
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Modal title={`Scenario categories for ${criterion.code}`} onClose={onClose}>
      <p className="text-sm text-ink-700">{criterion.title}</p>
      <p className="mt-3 text-sm text-ink-700">
        Tick the kinds of tests this requirement should have. A category counts as covered when an <strong>approved</strong> test case of that type is linked to the criterion. Leave everything unticked if you have not decided yet.
      </p>
      <fieldset className="mt-4 grid gap-2 sm:grid-cols-2">
        <legend className="sr-only">Applicable scenario categories</legend>
        {testTypes.map((t) => (
          <label key={t.value} className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={selected.includes(t.value)} onChange={() => toggle(t.value)} /> {t.label}
          </label>
        ))}
      </fieldset>
      {error && <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50">Cancel</button>
        <button type="button" onClick={handleSave} disabled={saving} className="rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark disabled:opacity-60">{saving ? 'Saving...' : 'Save categories'}</button>
      </div>
    </Modal>
  );
}
