import { useState } from 'react';
import Modal from './Modal.jsx';
import { storiesApi } from '../services/storiesApi.js';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';
import { workItemStatuses } from '../utils/labels.js';

const inputClass = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-trace';

// story = null -> create a new story. story = object -> edit it.
// "projects" is the list for the project dropdown (only used when creating).
export default function StoryFormModal({ story, projects = [], defaultProjectId, onClose, onSaved }) {
  const isEdit = Boolean(story);
  const [form, setForm] = useState({
    projectId: story?.projectId ?? defaultProjectId ?? projects[0]?.id ?? '',
    jiraKey: story?.jiraKey ?? '',
    title: story?.title ?? '',
    description: story?.description ?? '',
    userStory: story?.userStory ?? '',
    scope: story?.scope ?? '',
    status: story?.status ?? 'TO_DO',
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
      let saved;
      if (isEdit) {
        const { projectId, ...changes } = form; // eslint-disable-line no-unused-vars
        saved = await storiesApi.update(story.id, changes);
      } else {
        saved = await storiesApi.create({ ...form, projectId: Number(form.projectId) });
      }
      onSaved(saved);
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Modal title={isEdit ? 'Edit story' : 'New story'} onClose={onClose} width="max-w-2xl">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {!isEdit && (
          <div>
            <label htmlFor="story-project" className="text-sm font-medium">Project</label>
            <select id="story-project" className={inputClass} value={form.projectId} onChange={setField('projectId')}>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.key})</option>
              ))}
            </select>
            {fieldError('projectId')}
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="story-key" className="text-sm font-medium">Jira issue key</label>
            <input id="story-key" className={`${inputClass} uppercase`} value={form.jiraKey} onChange={setField('jiraKey')} placeholder="USER-101" autoFocus />
            {fieldError('jiraKey')}
          </div>
          <div className="md:col-span-2">
            <label htmlFor="story-title" className="text-sm font-medium">Story title</label>
            <input id="story-title" className={inputClass} value={form.title} onChange={setField('title')} maxLength={200} />
            {fieldError('title')}
          </div>
        </div>

        <div>
          <label htmlFor="story-user-story" className="text-sm font-medium">User story (optional)</label>
          <textarea id="story-user-story" className={inputClass} rows={2} value={form.userStory} onChange={setField('userStory')} placeholder="As a ..., I want ..., so that ..." />
          {fieldError('userStory')}
        </div>
        <div>
          <label htmlFor="story-description" className="text-sm font-medium">Description (optional)</label>
          <textarea id="story-description" className={inputClass} rows={3} value={form.description} onChange={setField('description')} />
          {fieldError('description')}
        </div>
        <div>
          <label htmlFor="story-scope" className="text-sm font-medium">Scope (optional)</label>
          <textarea id="story-scope" className={inputClass} rows={2} value={form.scope} onChange={setField('scope')} />
          {fieldError('scope')}
        </div>
        <div className="md:w-1/3">
          <label htmlFor="story-status" className="text-sm font-medium">Status</label>
          <select id="story-status" className={inputClass} value={form.status} onChange={setField('status')}>
            {workItemStatuses.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        {formError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{formError}</p>}

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={saving || (!isEdit && projects.length === 0)} className="rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark disabled:opacity-60">
            {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create story'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
