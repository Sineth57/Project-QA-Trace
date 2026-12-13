import { useState } from 'react';
import Modal from './Modal.jsx';
import { criteriaApi } from '../services/criteriaApi.js';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';
import { priorities, criteriaReviewStatuses } from '../utils/labels.js';

const inputClass = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-trace';

// criteria = null -> create. criteria = object -> edit.
// When creating: pass storyId (fixed story) OR stories (shows a story dropdown).
export default function CriteriaFormModal({ criteria, storyId, stories = [], onClose, onSaved }) {
  const isEdit = Boolean(criteria);
  const [form, setForm] = useState({
    storyId: storyId ?? stories[0]?.id ?? '',
    title: criteria?.title ?? '',
    description: criteria?.description ?? '',
    expectedBehavior: criteria?.expectedBehavior ?? '',
    priority: criteria?.priority ?? 'MEDIUM',
    reviewStatus: criteria?.reviewStatus ?? 'PENDING_REVIEW',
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
    const { storyId: chosenStory, ...fields } = form;
    try {
      const saved = isEdit
        ? await criteriaApi.update(criteria.id, fields)
        : await criteriaApi.create(chosenStory, fields);
      onSaved(saved);
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
      setSaving(false);
    }
  }

  const needsStoryPicker = !isEdit && !storyId;

  return (
    <Modal title={isEdit ? `Edit ${criteria.code}` : 'New acceptance criterion'} onClose={onClose} width="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {needsStoryPicker && (
          <div>
            <label htmlFor="ac-story" className="text-sm font-medium">Story</label>
            <select id="ac-story" className={inputClass} value={form.storyId} onChange={setField('storyId')}>
              {stories.map((s) => (
                <option key={s.id} value={s.id}>{s.jiraKey} - {s.title} ({s.project.key})</option>
              ))}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="ac-title" className="text-sm font-medium">Title</label>
          <input id="ac-title" className={inputClass} value={form.title} onChange={setField('title')} maxLength={200} autoFocus placeholder="e.g. User can log in using valid credentials" />
          {fieldError('title')}
        </div>
        <div>
          <label htmlFor="ac-description" className="text-sm font-medium">Description (optional)</label>
          <textarea id="ac-description" className={inputClass} rows={3} value={form.description} onChange={setField('description')} />
          {fieldError('description')}
        </div>
        <div>
          <label htmlFor="ac-expected" className="text-sm font-medium">Expected behavior (optional)</label>
          <textarea id="ac-expected" className={inputClass} rows={3} value={form.expectedBehavior} onChange={setField('expectedBehavior')} />
          {fieldError('expectedBehavior')}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="ac-priority" className="text-sm font-medium">Priority</label>
            <select id="ac-priority" className={inputClass} value={form.priority} onChange={setField('priority')}>
              {priorities.map((p) => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ac-review" className="text-sm font-medium">Review status</label>
            <select id="ac-review" className={inputClass} value={form.reviewStatus} onChange={setField('reviewStatus')}>
              {criteriaReviewStatuses.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>

        {!isEdit && <p className="text-xs text-ink-700">The ID (AC01, AC02, ...) is created automatically.</p>}
        {formError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{formError}</p>}

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={saving || (needsStoryPicker && stories.length === 0)} className="rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark disabled:opacity-60">
            {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create criterion'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
