import { useState } from 'react';
import Modal from './Modal.jsx';
import { subtasksApi } from '../services/storiesApi.js';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';
import { workItemStatuses } from '../utils/labels.js';

const inputClass = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-trace';

// subtask = null -> create under storyId. subtask = object -> edit it.
export default function SubtaskFormModal({ storyId, subtask, onClose, onSaved }) {
  const isEdit = Boolean(subtask);
  const [form, setForm] = useState({
    jiraKey: subtask?.jiraKey ?? '',
    title: subtask?.title ?? '',
    description: subtask?.description ?? '',
    status: subtask?.status ?? 'TO_DO',
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const setField = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));
  const fieldError = (name) => fieldErrors[name] && <p className="mt-1 text-xs text-red-700">{fieldErrors[name]}</p>;

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    setFieldErrors({});
    try {
      const saved = isEdit ? await subtasksApi.update(subtask.id, form) : await subtasksApi.create(storyId, form);
      onSaved(saved);
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Modal title={isEdit ? 'Edit subtask' : 'New subtask'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="sub-key" className="text-sm font-medium">Jira issue key</label>
            <input id="sub-key" className={`${inputClass} uppercase`} value={form.jiraKey} onChange={setField('jiraKey')} placeholder="USER-102" autoFocus />
            {fieldError('jiraKey')}
          </div>
          <div className="md:col-span-2">
            <label htmlFor="sub-title" className="text-sm font-medium">Subtask title</label>
            <input id="sub-title" className={inputClass} value={form.title} onChange={setField('title')} maxLength={200} />
            {fieldError('title')}
          </div>
        </div>
        <div>
          <label htmlFor="sub-description" className="text-sm font-medium">Description (optional)</label>
          <textarea id="sub-description" className={inputClass} rows={3} value={form.description} onChange={setField('description')} />
          {fieldError('description')}
        </div>
        <div className="md:w-1/2">
          <label htmlFor="sub-status" className="text-sm font-medium">Status</label>
          <select id="sub-status" className={inputClass} value={form.status} onChange={setField('status')}>
            {workItemStatuses.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        {formError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{formError}</p>}

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={saving} className="rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark disabled:opacity-60">
            {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create subtask'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
