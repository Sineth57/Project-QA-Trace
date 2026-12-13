import { useEffect, useState } from 'react';
import Modal from './Modal.jsx';
import StepsEditor from './StepsEditor.jsx';
import { testCasesApi } from '../services/testCasesApi.js';
import { storiesApi } from '../services/storiesApi.js';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';
import { testTypes, priorities, testReviewStatuses, automationStatuses, automationSuitabilities } from '../utils/labels.js';

const inputClass = 'mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-trace';

function Select({ id, label, value, onChange, options }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <select id={id} className={inputClass} value={value} onChange={onChange}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

// testCase = null -> create. testCase = object (from the detail API, with steps) -> edit.
// "stories" is the list for the story dropdown (create only).
export default function TestCaseFormModal({ testCase, stories = [], defaultStoryId, onClose, onSaved }) {
  const isEdit = Boolean(testCase);
  const [form, setForm] = useState({
    storyId: testCase?.story.id ?? defaultStoryId ?? stories[0]?.id ?? '',
    subtaskId: testCase?.subtask?.id ?? '',
    scenario: testCase?.scenario ?? '',
    preconditions: testCase?.preconditions ?? '',
    testData: testCase?.testData ?? '',
    expectedResult: testCase?.expectedResult ?? '',
    testType: testCase?.testType ?? 'FUNCTIONAL',
    priority: testCase?.priority ?? 'MEDIUM',
    automationSuitability: testCase?.automationSuitability ?? 'SUITABLE',
    automationStatus: testCase?.automationStatus ?? 'NOT_AUTOMATED',
    reviewStatus: testCase?.reviewStatus ?? 'PENDING_REVIEW',
  });
  const [steps, setSteps] = useState(
    testCase?.steps?.length
      ? testCase.steps.map((s) => ({ action: s.action, expectedResult: s.expectedResult ?? '' }))
      : [{ action: '', expectedResult: '' }],
  );
  const [subtasks, setSubtasks] = useState([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const setField = (name) => (e) => setForm((f) => ({ ...f, [name]: e.target.value }));
  const fieldError = (name) => fieldErrors[name] && <p className="mt-1 text-xs text-red-700">{fieldErrors[name]}</p>;

  // Load the subtasks of the chosen story for the subtask dropdown.
  useEffect(() => {
    if (!form.storyId) return;
    storiesApi.get(form.storyId).then((s) => setSubtasks(s.subtasks)).catch(() => setSubtasks([]));
  }, [form.storyId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    setFieldErrors({});
    const { storyId, subtaskId, ...fields } = form;
    const payload = {
      ...fields,
      subtaskId: subtaskId ? Number(subtaskId) : null,
      steps: steps.map((s) => ({ action: s.action, expectedResult: s.expectedResult })),
    };
    try {
      const saved = isEdit
        ? await testCasesApi.update(testCase.id, payload)
        : await testCasesApi.create({ ...payload, storyId: Number(storyId) });
      onSaved(saved);
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Modal title={isEdit ? `Edit ${testCase.code}` : 'New test case'} onClose={onClose} width="max-w-3xl">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="tc-story" className="text-sm font-medium">Story</label>
            {isEdit ? (
              <p className="mt-1 py-2 text-sm">{testCase.story.jiraKey} - {testCase.story.title}</p>
            ) : (
              <select id="tc-story" className={inputClass} value={form.storyId} onChange={(e) => setForm((f) => ({ ...f, storyId: e.target.value, subtaskId: '' }))}>
                {stories.map((s) => <option key={s.id} value={s.id}>{s.jiraKey} - {s.title} ({s.project.key})</option>)}
              </select>
            )}
            {fieldError('storyId')}
          </div>
          <div>
            <label htmlFor="tc-subtask" className="text-sm font-medium">Subtask (optional)</label>
            <select id="tc-subtask" className={inputClass} value={form.subtaskId} onChange={setField('subtaskId')}>
              <option value="">None (story level)</option>
              {subtasks.map((s) => <option key={s.id} value={s.id}>{s.jiraKey} - {s.title}</option>)}
            </select>
            {fieldError('subtaskId')}
          </div>
        </div>

        <div>
          <label htmlFor="tc-scenario" className="text-sm font-medium">Test scenario</label>
          <input id="tc-scenario" className={inputClass} value={form.scenario} onChange={setField('scenario')} maxLength={300} autoFocus placeholder="e.g. Login with valid credentials" />
          {fieldError('scenario')}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="tc-pre" className="text-sm font-medium">Preconditions (optional)</label>
            <textarea id="tc-pre" className={inputClass} rows={2} value={form.preconditions} onChange={setField('preconditions')} />
            {fieldError('preconditions')}
          </div>
          <div>
            <label htmlFor="tc-data" className="text-sm font-medium">Test data (optional)</label>
            <textarea id="tc-data" className={inputClass} rows={2} value={form.testData} onChange={setField('testData')} />
            {fieldError('testData')}
          </div>
        </div>

        <StepsEditor steps={steps} onChange={setSteps} errors={fieldErrors} />

        <div>
          <label htmlFor="tc-expected" className="text-sm font-medium">Expected result</label>
          <textarea id="tc-expected" className={inputClass} rows={2} value={form.expectedResult} onChange={setField('expectedResult')} />
          {fieldError('expectedResult')}
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Select id="tc-type" label="Test type" value={form.testType} onChange={setField('testType')} options={testTypes} />
          <Select id="tc-priority" label="Priority" value={form.priority} onChange={setField('priority')} options={priorities} />
          <Select id="tc-review" label="Review status" value={form.reviewStatus} onChange={setField('reviewStatus')} options={testReviewStatuses} />
          <Select id="tc-suit" label="Automation suitability" value={form.automationSuitability} onChange={setField('automationSuitability')} options={automationSuitabilities} />
          <Select id="tc-auto" label="Automation status" value={form.automationStatus} onChange={setField('automationStatus')} options={automationStatuses} />
        </div>

        {!isEdit && <p className="text-xs text-ink-700">The ID (TC001, TC002, ...) is created automatically.</p>}
        {formError && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{formError}</p>}

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50">Cancel</button>
          <button type="submit" disabled={saving || (!isEdit && stories.length === 0)} className="rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark disabled:opacity-60">
            {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create test case'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
