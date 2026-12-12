import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search, ListTree, Pencil, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import StoryFormModal from '../components/StoryFormModal.jsx';
import DeleteStoryDialog from '../components/DeleteStoryDialog.jsx';
import { storiesApi } from '../services/storiesApi.js';
import { projectsApi } from '../services/projectsApi.js';
import { getErrorMessage } from '../utils/errors.js';
import { workItemStatuses } from '../utils/labels.js';

export default function StoriesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const projectId = searchParams.get('projectId') || '';

  const [projects, setProjects] = useState(null);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [formFor, setFormFor] = useState(undefined); // undefined = closed, null = new, object = edit
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    projectsApi.list().then(setProjects).catch((err) => setError(getErrorMessage(err)));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setStories(
        await storiesApi.list({
          projectId: projectId || undefined,
          search: search || undefined,
          status: status || undefined,
        }),
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [projectId, search, status]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  const changeProject = (e) => {
    const value = e.target.value;
    setSearchParams(value ? { projectId: value } : {});
  };

  const filtering = Boolean(search || status || projectId);
  const noProjects = projects && projects.length === 0;

  return (
    <>
      <PageHeader title="Stories & Subtasks" subtitle="Jira stories and their subtasks. Open a story to manage its subtasks.">
        <button
          type="button"
          onClick={() => setFormFor(null)}
          disabled={noProjects}
          className="inline-flex items-center gap-2 rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark disabled:opacity-60"
        >
          <Plus size={16} aria-hidden="true" /> New story
        </button>
      </PageHeader>

      {noProjects ? (
        <EmptyState icon={ListTree} title="Create a project first" text="Every story belongs to a project.">
          <Link to="/projects" className="rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark">
            Go to Projects
          </Link>
        </EmptyState>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-3">
            <select aria-label="Filter by project" value={projectId} onChange={changeProject} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm">
              <option value="">All projects</option>
              {(projects || []).map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.key})</option>
              ))}
            </select>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-2.5 text-ink-300" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search stories"
                placeholder="Search by key or title"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-64 rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
              />
            </div>
            <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm">
              <option value="">All statuses</option>
              {workItemStatuses.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>

          {error && (
            <div role="alert" className="mb-4 flex items-center justify-between rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">
              <span>{error}</span>
              <button type="button" onClick={load} className="font-medium underline">Try again</button>
            </div>
          )}

          {loading && stories.length === 0 && !error && <p className="text-sm text-ink-700">Loading stories...</p>}

          {!loading && !error && stories.length === 0 && (
            <EmptyState
              icon={ListTree}
              title={filtering ? 'No stories match your filters' : 'No stories yet'}
              text={filtering ? 'Try different filters or clear the search.' : 'Add the Jira stories you are reviewing.'}
            >
              {!filtering && (
                <button type="button" onClick={() => setFormFor(null)} className="rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark">
                  Create story
                </button>
              )}
            </EmptyState>
          )}

          {stories.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-ink-700">
                  <tr>
                    <th className="px-4 py-3 font-medium">Jira key</th>
                    <th className="px-4 py-3 font-medium">Story</th>
                    <th className="px-4 py-3 font-medium">Project</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Subtasks</th>
                    <th className="px-4 py-3 text-right font-medium">Criteria</th>
                    <th className="px-4 py-3 text-right font-medium">Test cases</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stories.map((s) => (
                    <tr key={s.id} className="border-b border-slate-100 last:border-0">
                      <td className="px-4 py-3 font-mono text-xs">{s.jiraKey}</td>
                      <td className="px-4 py-3">
                        <Link to={`/stories/${s.id}`} className="font-medium text-trace-dark hover:underline">{s.title}</Link>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{s.project.key}</td>
                      <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                      <td className="px-4 py-3 text-right">{s._count.subtasks}</td>
                      <td className="px-4 py-3 text-right">{s._count.acceptanceCriteria}</td>
                      <td className="px-4 py-3 text-right">{s._count.testCases}</td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button type="button" aria-label={`Edit ${s.jiraKey}`} onClick={() => setFormFor(s)} className="rounded p-1.5 text-ink-700 hover:bg-slate-100">
                            <Pencil size={16} aria-hidden="true" />
                          </button>
                          <button type="button" aria-label={`Delete ${s.jiraKey}`} onClick={() => setDeleting(s)} className="rounded p-1.5 text-red-700 hover:bg-red-50">
                            <Trash2 size={16} aria-hidden="true" />
                          </button>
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
        <StoryFormModal
          story={formFor}
          projects={projects || []}
          defaultProjectId={projectId ? Number(projectId) : undefined}
          onClose={() => setFormFor(undefined)}
          onSaved={() => {
            setFormFor(undefined);
            load();
          }}
        />
      )}
      {deleting && (
        <DeleteStoryDialog
          story={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={() => {
            setDeleting(null);
            load();
          }}
        />
      )}
    </>
  );
}
