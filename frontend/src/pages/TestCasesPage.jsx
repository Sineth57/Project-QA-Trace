import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search, FlaskConical, Pencil, Trash2, Copy, Upload } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import OptionBadge from '../components/OptionBadge.jsx';
import TestCaseFormModal from '../components/TestCaseFormModal.jsx';
import DeleteTestCaseDialog from '../components/DeleteTestCaseDialog.jsx';
import { testCasesApi } from '../services/testCasesApi.js';
import { storiesApi } from '../services/storiesApi.js';
import { projectsApi } from '../services/projectsApi.js';
import { getErrorMessage } from '../utils/errors.js';
import { testTypes, priorities, testReviewStatuses, automationStatuses } from '../utils/labels.js';

const selectClass = 'rounded-md border border-slate-300 bg-white px-3 py-2 text-sm';

export default function TestCasesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const projectId = searchParams.get('projectId') || '';
  const storyId = searchParams.get('storyId') || '';

  const [projects, setProjects] = useState([]);
  const [stories, setStories] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const [search, setSearch] = useState('');
  const [testType, setTestType] = useState('');
  const [priority, setPriority] = useState('');
  const [reviewStatus, setReviewStatus] = useState('');
  const [automationStatus, setAutomationStatus] = useState('');
  const [selected, setSelected] = useState([]);
  const [formFor, setFormFor] = useState(undefined); // undefined = closed, null = new, object = edit
  const [deleting, setDeleting] = useState(null); // one test case
  const [bulkDeleting, setBulkDeleting] = useState(false);

  useEffect(() => {
    Promise.all([projectsApi.list(), storiesApi.list()])
      .then(([p, s]) => { setProjects(p); setStories(s); })
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await testCasesApi.list({
        projectId: projectId || undefined,
        storyId: storyId || undefined,
        search: search || undefined,
        testType: testType || undefined,
        priority: priority || undefined,
        reviewStatus: reviewStatus || undefined,
        automationStatus: automationStatus || undefined,
      });
      setItems(data);
      setSelected((sel) => sel.filter((id) => data.some((t) => t.id === id)));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [projectId, storyId, search, testType, priority, reviewStatus, automationStatus]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  const setUrlFilter = (name, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(name, value); else next.delete(name);
    if (name === 'projectId') next.delete('storyId');
    setSearchParams(next);
  };

  const storiesInProject = (stories || []).filter((s) => !projectId || s.projectId === Number(projectId));
  const noStories = stories && stories.length === 0;
  const filtering = Boolean(projectId || storyId || search || testType || priority || reviewStatus || automationStatus);
  const allSelected = items.length > 0 && selected.length === items.length;

  const toggle = (id) => setSelected((sel) => (sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]));
  const toggleAll = () => setSelected(allSelected ? [] : items.map((t) => t.id));

  async function applyBulk(changes) {
    try {
      const { updated } = await testCasesApi.bulkUpdate(selected, changes);
      setNotice(`Updated ${updated} test case${updated === 1 ? '' : 's'}.`);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDuplicate(t) {
    try {
      const copy = await testCasesApi.duplicate(t.id);
      setNotice(`Created ${copy.code} as a copy of ${t.code}.`);
      load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  // Test cases are listed without steps, so load the full record before editing.
  async function openEdit(t) {
    try {
      setFormFor(await testCasesApi.get(t.id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <>
      <PageHeader title="Test Cases" subtitle="Developer-written test cases under review, and the ones you add yourself.">
        <div className="flex gap-2">
          <Link to="/test-cases/import" className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50">
            <Upload size={16} aria-hidden="true" /> Import
          </Link>
          <button type="button" onClick={() => setFormFor(null)} disabled={noStories || !stories} className="inline-flex items-center gap-2 rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark disabled:opacity-60">
            <Plus size={16} aria-hidden="true" /> New test case
          </button>
        </div>
      </PageHeader>

      {noStories ? (
        <EmptyState icon={FlaskConical} title="Create a story first" text="Every test case belongs to a story.">
          <Link to="/stories" className="rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark">Go to Stories</Link>
        </EmptyState>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-3">
            <select aria-label="Filter by project" value={projectId} onChange={(e) => setUrlFilter('projectId', e.target.value)} className={selectClass}>
              <option value="">All projects</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.key})</option>)}
            </select>
            <select aria-label="Filter by story" value={storyId} onChange={(e) => setUrlFilter('storyId', e.target.value)} className={selectClass}>
              <option value="">All stories</option>
              {storiesInProject.map((s) => <option key={s.id} value={s.id}>{s.jiraKey} - {s.title}</option>)}
            </select>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-2.5 text-ink-300" aria-hidden="true" />
              <input type="search" aria-label="Search test cases" placeholder="Search by ID or scenario" value={search} onChange={(e) => setSearch(e.target.value)} className="w-56 rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm" />
            </div>
            <select aria-label="Filter by test type" value={testType} onChange={(e) => setTestType(e.target.value)} className={selectClass}>
              <option value="">All types</option>
              {testTypes.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <select aria-label="Filter by priority" value={priority} onChange={(e) => setPriority(e.target.value)} className={selectClass}>
              <option value="">All priorities</option>
              {priorities.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <select aria-label="Filter by review status" value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value)} className={selectClass}>
              <option value="">All review statuses</option>
              {testReviewStatuses.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <select aria-label="Filter by automation status" value={automationStatus} onChange={(e) => setAutomationStatus(e.target.value)} className={selectClass}>
              <option value="">All automation statuses</option>
              {automationStatuses.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>

          {notice && (
            <div role="status" className="mb-4 flex items-center justify-between rounded-md bg-trace-soft px-4 py-3 text-sm text-trace-dark">
              <span>{notice}</span>
              <button type="button" onClick={() => setNotice(null)} className="font-medium underline">Dismiss</button>
            </div>
          )}
          {error && (
            <div role="alert" className="mb-4 flex items-center justify-between rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">
              <span>{error}</span>
              <button type="button" onClick={() => { setError(null); load(); }} className="font-medium underline">Try again</button>
            </div>
          )}

          {selected.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-3 rounded-md border border-slate-200 bg-white px-4 py-3 text-sm">
              <strong>{selected.length} selected</strong>
              <select aria-label="Set review status for selected" value="" onChange={(e) => e.target.value && applyBulk({ reviewStatus: e.target.value })} className={selectClass}>
                <option value="">Set review status...</option>
                {testReviewStatuses.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select aria-label="Set automation status for selected" value="" onChange={(e) => e.target.value && applyBulk({ automationStatus: e.target.value })} className={selectClass}>
                <option value="">Set automation status...</option>
                {automationStatuses.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select aria-label="Set priority for selected" value="" onChange={(e) => e.target.value && applyBulk({ priority: e.target.value })} className={selectClass}>
                <option value="">Set priority...</option>
                {priorities.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <button type="button" onClick={() => setBulkDeleting(true)} className="rounded-md border border-red-200 px-3 py-2 font-medium text-red-700 hover:bg-red-50">Delete selected</button>
              <button type="button" onClick={() => setSelected([])} className="underline">Clear selection</button>
            </div>
          )}

          {loading && items.length === 0 && !error && <p className="text-sm text-ink-700">Loading test cases...</p>}
          {!loading && !error && items.length === 0 && (
            <EmptyState icon={FlaskConical} title={filtering ? 'No test cases match your filters' : 'No test cases yet'} text={filtering ? 'Try different filters or clear the search.' : 'Add the developer-written test cases you are reviewing.'} />
          )}

          {items.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-ink-700">
                  <tr>
                    <th className="w-10 px-4 py-3"><input type="checkbox" aria-label="Select all test cases" checked={allSelected} onChange={toggleAll} /></th>
                    <th className="px-4 py-3 font-medium">ID</th>
                    <th className="px-4 py-3 font-medium">Scenario</th>
                    <th className="px-4 py-3 font-medium">Story</th>
                    <th className="px-4 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Priority</th>
                    <th className="px-4 py-3 font-medium">Review</th>
                    <th className="px-4 py-3 font-medium">Automation</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((t) => (
                    <tr key={t.id} className="border-b border-slate-100 last:border-0">
                      <td className="px-4 py-3"><input type="checkbox" aria-label={`Select ${t.code}`} checked={selected.includes(t.id)} onChange={() => toggle(t.id)} /></td>
                      <td className="px-4 py-3 font-mono text-xs">{t.code}</td>
                      <td className="px-4 py-3">
                        <Link to={`/test-cases/${t.id}`} className="font-medium text-trace-dark hover:underline">{t.scenario}</Link>
                        <p className="mt-0.5 text-xs text-ink-700">{t._count.steps} step{t._count.steps === 1 ? '' : 's'}</p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">
                        {t.story.jiraKey}
                        {t.subtask && <span className="block text-ink-700">{t.subtask.jiraKey}</span>}
                      </td>
                      <td className="px-4 py-3"><OptionBadge options={testTypes} value={t.testType} /></td>
                      <td className="px-4 py-3"><OptionBadge options={priorities} value={t.priority} /></td>
                      <td className="px-4 py-3"><OptionBadge options={testReviewStatuses} value={t.reviewStatus} /></td>
                      <td className="px-4 py-3"><OptionBadge options={automationStatuses} value={t.automationStatus} /></td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button type="button" aria-label={`Edit ${t.code}`} onClick={() => openEdit(t)} className="rounded p-1.5 text-ink-700 hover:bg-slate-100"><Pencil size={16} aria-hidden="true" /></button>
                          <button type="button" aria-label={`Duplicate ${t.code}`} onClick={() => handleDuplicate(t)} className="rounded p-1.5 text-ink-700 hover:bg-slate-100"><Copy size={16} aria-hidden="true" /></button>
                          <button type="button" aria-label={`Delete ${t.code}`} onClick={() => setDeleting(t)} className="rounded p-1.5 text-red-700 hover:bg-red-50"><Trash2 size={16} aria-hidden="true" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {formFor !== undefined && (
        <TestCaseFormModal
          testCase={formFor}
          stories={storiesInProject}
          defaultStoryId={storyId ? Number(storyId) : undefined}
          onClose={() => setFormFor(undefined)}
          onSaved={() => { setFormFor(undefined); load(); }}
        />
      )}
      {deleting && <DeleteTestCaseDialog testCase={deleting} onClose={() => setDeleting(null)} onDeleted={() => { setDeleting(null); load(); }} />}
      {bulkDeleting && <DeleteTestCaseDialog ids={selected} onClose={() => setBulkDeleting(false)} onDeleted={() => { setBulkDeleting(false); setSelected([]); load(); }} />}
    </>
  );
}
