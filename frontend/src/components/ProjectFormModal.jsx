import { useState } from 'react';
import Modal from './Modal.jsx';
import { projectsApi } from '../services/projectsApi.js';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';

const inputClass =
  'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-trace';

// Used for both "New project" (project = null) and "Edit project".
export default function ProjectFormModal({ project, onClose, onSaved }) {
  const isEdit = Boolean(project);
  const [form, setForm] = useState({
    name: project?.name ?? '',
    key: project?.key ?? '',
    description: project?.description ?? '',
    status: project?.status ?? 'ACTIVE',
  });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const setField = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    setFieldErrors({});
    try {
      const saved = isEdit
        ? await projectsApi.update(project.id, form)
        : await projectsApi.create(form);
      onSaved(saved);
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
      setSaving(false);
    }
  }

  const fieldError = (name) =>
    fieldErrors[name] && <p className="mt-1 text-xs text-red-700">{fieldErrors[name]}</p>;

  return (
    <Modal title={isEdit ? 'Edit project' : 'New project'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="project-name" className="text-sm font-medium">
            Project name
          </label>
          <input
            id="project-name"
            className={inputClass}
            value={form.name}
            onChange={setField('name')}
            autoFocus
            maxLength={100}
          />
          {fieldError('name')}
        </div>

        <div>
          <label htmlFor="project-key" className="text-sm font-medium">
            Project key
          </label>
          <input
            id="project-key"
            className={`${inputClass} uppercase`}
            value={form.key}
            onChange={setField('key')}
            maxLength={10}
            placeholder="e.g. USER"
          />
          <p className="mt-1 text-xs text-ink-700">
            Short code, usually the same as your Jira project key. Letters and numbers only.
          </p>
          {fieldError('key')}
        </div>

        <div>
          <label htmlFor="project-description" className="text-sm font-medium">
            Description (optional)
          </label>
          <textarea
            id="project-description"
            className={inputClass}
            rows={3}
            value={form.description}
            onChange={setField('description')}
            maxLength={1000}
          />
          {fieldError('description')}
        </div>

        <div>
          <label htmlFor="project-status" className="text-sm font-medium">
            Status
          </label>
          <select
            id="project-status"
            className={inputClass}
            value={form.status}
            onChange={setField('status')}
          >
            <option value="ACTIVE">Active</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </div>

        {formError && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">
            {formError}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark disabled:opacity-60"
          >
            {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create project'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
