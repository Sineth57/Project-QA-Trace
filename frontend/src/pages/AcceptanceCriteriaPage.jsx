import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, CheckSquare, Pencil, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import OptionBadge from '../components/OptionBadge.jsx';
import CriteriaFormModal from '../components/CriteriaFormModal.jsx';
import DeleteCriteriaDialog from '../components/DeleteCriteriaDialog.jsx';
import { criteriaApi } from '../services/criteriaApi.js';
import { storiesApi } from '../services/storiesApi.js';
import { projectsApi } from '../services/projectsApi.js';
import { getErrorMessage } from '../utils/errors.js';
import { priorities, criteriaReviewStatuses } from '../utils/labels.js';

const selectClass = 'rounded-md border border-slate-300 bg-white px-3 py-2 text-sm';

export default function AcceptanceCriteriaPage() {
  const [projects, setProjects] = useState([]);
  const [stories, setStories] = useState(null); // all stories, used for filters and the form
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [projectId, setProjectId] = useState('');
  const [storyId, setStoryId] = useState('');
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState('');
  const [reviewStatus, setReviewStatus] = useState('');
  const [formFor, setFormFor] = useState(undefined); // undefined = closed, null = new, object = edit
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    Promise.all([projectsApi.list(), storiesApi.list()])
      .then(([p, s]) => {
        setProjects(p);
        setStories(s);
      })
      .catch((err) => setError(getErrorMessage(err)));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(
        await criteriaApi.list({
          projectId: projectId || undefined,
          storyId: storyId || undefined,
          search: search || undefined,
          priority: priority || undefined,
          reviewStatus: reviewStatus || undefined,
        }),
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [projectId, storyId, search, priority, reviewStatus]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  const storiesInProject = (stories || []).filter((s) => !projectId || s.projectId === Number(projectId));
  const noStories = stories && stories.length === 0;
  const filtering = Boolean(projectId || storyId || search || priority || reviewStatus);

  return (
    <>
      <PageHeader title="Acceptance Criteria" subtitle="Each requirement of a story, stored one by one so test cases can be linked to it.">
        <button type="button" onClick={() => setFormFor(null)} disabled={noStories || !stories} className="inline-flex items-center gap-2 rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark disabled:opacity-60">
          <Plus size={16} aria-hidden="true" /> New criterion
        </button>
      </PageHeader>

      {noStories ? (
        <EmptyState icon={CheckSquare} title="Create a story first" text="Every acceptance criterion belongs to a story.">
          <Link to="/stories" className="rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark">Go to Stories</Link>
        </EmptyState>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-3">
            <select aria-label="Filter by project" value={projectId} onChange={(e) => { setProjectId(e.target.value); setStoryId(''); }} className={selectClass}>
              <option value="">All projects</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.key})</option>)}
            </select>
            <select aria-label="Filter by story" value={storyId} onChange={(e) => setStoryId(e.target.value)} className={selectClass}>
              <option value="">All stories</option>
              {storiesInProject.map((s) => <option key={s.id} value={s.id}>{s.jiraKey} - {s.title}</option>)}
            </select>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-2.5 text-ink-300" aria-hidden="true" />
              <input type="search" aria-label="Search criteria" placeholder="Search by ID or title" value={search} onChange={(e) => setSearch(e.target.value)} className="w-56 rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm" />
            </div>
            <select aria-label="Filter by priority" value={priority} onChange={(e) => setPriority(e.target.value)} className={selectClass}>
              <option value="">All priorities</option>
              {priorities.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
            <select aria-label="Filter by review status" value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value)} className={selectClass}>
              <option value="">All review statuses</option>
              {criteriaReviewStatuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>

          {error && (
            <div role="alert" className="mb-4 flex items-center justify-between rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">
              <span>{error}</span>
              <button type="button" onClick={load} className="font-medium underline">Try again</button>
            </div>
          )}
          {loading && items.length === 0 && !error && <p className="text-sm text-ink-700">Loading acceptance criteria...</p>}

          {!loading && !error && items.length === 0 && (
            <EmptyState
              icon={CheckSquare}
              title={filtering ? 'No criteria match your filters' : 'No acceptance criteria yet'}
              text={filtering ? 'Try different filters or clear the search.' : 'Add the acceptance criteria of your stories one by one.'}
            />
          )}

          {items.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-ink-700">
                  <tr>
                    <th className="px-4 py-3 font-medium">ID</th>
                    <th className="px-4 py-3 font-medium">Criterion</th>
                    <th className="px-4 py-3 font-medium">Story</th>
                    <th className="px-4 py-3 font-medium">Priority</th>
                    <th className="px-4 py-3 font-medium">Review</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((c) => (
                    <tr key={c.id} className="border-b border-slate-100 last:border-0">
                      <td className="px-4 py-3 font-mono text-xs">{c.code}</td>
                      <td className="px-4 py-3">
                        {c.title}
                        {c.expectedBehavior && <p className="mt-0.5 max-w-md truncate text-xs text-ink-700">Expected: {c.expectedBehavior}</p>}
                      </td>
                      <td className="px-4 py-3">
                        <Link to={`/stories/${c.story.id}`} className="font-mono text-xs text-trace-dark hover:underline">{c.story.jiraKey}</Link>
                      </td>
                      <td className="px-4 py-3"><OptionBadge options={priorities} value={c.priority} /></td>
                      <td className="px-4 py-3"><OptionBadge options={criteriaReviewStatuses} value={c.reviewStatus} /></td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button type="button" aria-label={`Edit ${c.code}`} onClick={() => setFormFor(c)} className="rounded p-1.5 text-ink-700 hover:bg-slate-100"><Pencil size={16} aria-hidden="true" /></button>
                          <button type="button" aria-label={`Delete ${c.code}`} onClick={() => setDeleting(c)} className="rounded p-1.5 text-red-700 hover:bg-red-50"><Trash2 size={16} aria-hidden="true" /></button>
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
        <CriteriaFormModal
          criteria={formFor}
          stories={storiesInProject}
          onClose={() => setFormFor(undefined)}
          onSaved={() => { setFormFor(undefined); load(); }}
        />
      )}
      {deleting && (
        <DeleteCriteriaDialog criteria={deleting} onClose={() => setDeleting(null)} onDeleted={() => { setDeleting(null); load(); }} />
      )}
    </>
  );
}
