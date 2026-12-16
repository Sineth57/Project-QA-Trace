import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Copy } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import OptionBadge from '../components/OptionBadge.jsx';
import TestCaseFormModal from '../components/TestCaseFormModal.jsx';
import DeleteTestCaseDialog from '../components/DeleteTestCaseDialog.jsx';
import LinkedCriteriaSection from '../components/LinkedCriteriaSection.jsx';
import ExecutionsSection from '../components/ExecutionsSection.jsx';
import { testCasesApi } from '../services/testCasesApi.js';
import { getErrorMessage } from '../utils/errors.js';
import { testTypes, priorities, testReviewStatuses, automationStatuses, automationSuitabilities } from '../utils/labels.js';

function Field({ label, children }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-700">{label}</h3>
      <div className="mt-1 whitespace-pre-wrap text-sm">{children || <span className="text-ink-300">Not provided</span>}</div>
    </div>
  );
}

export default function TestCaseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [testCase, setTestCase] = useState(null);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      setTestCase(await testCasesApi.get(id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function changeReviewStatus(e) {
    try {
      setTestCase(await testCasesApi.update(testCase.id, { reviewStatus: e.target.value }));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDuplicate() {
    try {
      const copy = await testCasesApi.duplicate(testCase.id);
      navigate(`/test-cases/${copy.id}`);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  const back = (
    <Link to="/test-cases" className="mb-4 inline-flex items-center gap-1 text-sm text-trace-dark hover:underline">
      <ArrowLeft size={16} aria-hidden="true" /> All test cases
    </Link>
  );

  if (!testCase) {
    return (
      <>
        {back}
        {error ? <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p> : <p className="text-sm text-ink-700">Loading test case...</p>}
      </>
    );
  }

  const outline = 'inline-flex items-center gap-2 rounded-md border bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50';

  return (
    <>
      {back}
      <PageHeader title={`${testCase.code}: ${testCase.scenario}`} subtitle={`${testCase.project.name} / ${testCase.story.jiraKey} - ${testCase.story.title}${testCase.subtask ? ` / ${testCase.subtask.jiraKey}` : ''}`}>
        <div className="flex gap-2">
          <button type="button" onClick={() => setEditing(true)} className={`${outline} border-slate-300`}><Pencil size={16} aria-hidden="true" /> Edit</button>
          <button type="button" onClick={handleDuplicate} className={`${outline} border-slate-300`}><Copy size={16} aria-hidden="true" /> Duplicate</button>
          <button type="button" onClick={() => setDeleting(true)} className={`${outline} border-red-200 text-red-700 hover:bg-red-50`}><Trash2 size={16} aria-hidden="true" /> Delete</button>
        </div>
      </PageHeader>

      {error && <p role="alert" className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg border border-slate-200 bg-white p-4 text-sm">
        <div>
          <label htmlFor="quick-review" className="mr-2 text-ink-700">Review status</label>
          <select id="quick-review" value={testCase.reviewStatus} onChange={changeReviewStatus} className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm">
            {testReviewStatuses.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
        <div><span className="mr-2 text-ink-700">Type</span><OptionBadge options={testTypes} value={testCase.testType} /></div>
        <div><span className="mr-2 text-ink-700">Priority</span><OptionBadge options={priorities} value={testCase.priority} /></div>
        <div><span className="mr-2 text-ink-700">Automation</span><OptionBadge options={automationStatuses} value={testCase.automationStatus} /></div>
        <div><span className="mr-2 text-ink-700">Suitability</span><OptionBadge options={automationSuitabilities} value={testCase.automationSuitability} /></div>
      </div>

      <div className="mb-6 space-y-4 rounded-lg border border-slate-200 bg-white p-5">
        <Field label="Preconditions">{testCase.preconditions}</Field>
        <Field label="Test data">{testCase.testData}</Field>
        <Field label="Expected result">{testCase.expectedResult}</Field>
      </div>

      <LinkedCriteriaSection testCaseId={testCase.id} storyId={testCase.story.id} />

      <ExecutionsSection testCaseId={testCase.id} isApproved={testCase.reviewStatus === 'APPROVED'} />

      <h2 className="mb-3 text-sm font-semibold text-ink-700">Test steps ({testCase.steps.length})</h2>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-ink-700">
            <tr>
              <th className="w-16 px-4 py-3 font-medium">Step</th>
              <th className="px-4 py-3 font-medium">Action</th>
              <th className="px-4 py-3 font-medium">Expected result</th>
            </tr>
          </thead>
          <tbody>
            {testCase.steps.map((s) => (
              <tr key={s.id} className="border-b border-slate-100 last:border-0">
                <td className="px-4 py-3 font-semibold">{s.stepNumber}</td>
                <td className="px-4 py-3">{s.action}</td>
                <td className="px-4 py-3">{s.expectedResult || <span className="text-ink-300">-</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && <TestCaseFormModal testCase={testCase} onClose={() => setEditing(false)} onSaved={(saved) => { setEditing(false); setTestCase(saved); }} />}
      {deleting && <DeleteTestCaseDialog testCase={testCase} onClose={() => setDeleting(false)} onDeleted={() => navigate('/test-cases')} />}
    </>
  );
}
