import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, FolderKanban, Pencil, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Badge from '../components/Badge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ProjectFormModal from '../components/ProjectFormModal.jsx';
import DeleteProjectDialog from '../components/DeleteProjectDialog.jsx';
import { projectsApi } from '../services/projectsApi.js';
import { getErrorMessage } from '../utils/errors.js';
import { formatDate } from '../utils/format.js';

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [formFor, setFormFor] = useState(undefined); // undefined = closed, null = new, object = edit
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProjects(await projectsApi.list({ search: search || undefined, status: status || undefined }));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  // Wait a moment after typing so we do not call the API on every key press.
  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  const filtering = Boolean(search || status);

  return (
    <>
      <PageHeader title="Projects" subtitle="Each project groups the stories, criteria and test cases of one product or team.">
        <button
          type="button"
          onClick={() => setFormFor(null)}
          className="inline-flex items-center gap-2 rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark"
        >
          <Plus size={16} aria-hidden="true" /> New project
        </button>
      </PageHeader>

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-2.5 text-ink-300" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search projects"
            placeholder="Search by name or key"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64 rounded-md border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {error && (
        <div role="alert" className="mb-4 flex items-center justify-between rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">
          <span>{error}</span>
          <button type="button" onClick={load} className="font-medium underline">
            Try again
          </button>
        </div>
      )}

      {loading && projects.length === 0 && !error && <p className="text-sm text-ink-700">Loading projects...</p>}

      {!loading && !error && projects.length === 0 && (
        <EmptyState
          icon={FolderKanban}
          title={filtering ? 'No projects match your search' : 'No projects yet'}
          text={filtering ? 'Try a different name or clear the filters.' : 'Create your first project to start adding stories and test cases.'}
        >
          {!filtering && (
            <button
              type="button"
              onClick={() => setFormFor(null)}
              className="rounded-md bg-trace px-3 py-2 text-sm font-medium text-white hover:bg-trace-dark"
            >
              Create project
            </button>
          )}
        </EmptyState>
      )}

      {projects.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-ink-700">
              <tr>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Key</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Stories</th>
                <th className="px-4 py-3 text-right font-medium">Test cases</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((p) => (
                <tr key={p.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3">
                    <Link to={`/projects/${p.id}`} className="font-medium text-trace-dark hover:underline">
                      {p.name}
                    </Link>
                    {p.description && <p className="mt-0.5 max-w-xs truncate text-xs text-ink-700">{p.description}</p>}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{p.key}</td>
                  <td className="px-4 py-3">
                    <Badge tone={p.status === 'ACTIVE' ? 'green' : 'grey'}>{p.status === 'ACTIVE' ? 'Active' : 'Archived'}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">{p._count.stories}</td>
                  <td className="px-4 py-3 text-right">{p._count.testCases}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatDate(p.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button type="button" aria-label={`Edit ${p.name}`} onClick={() => setFormFor(p)} className="rounded p-1.5 text-ink-700 hover:bg-slate-100">
                        <Pencil size={16} aria-hidden="true" />
                      </button>
                      <button type="button" aria-label={`Delete ${p.name}`} onClick={() => setDeleting(p)} className="rounded p-1.5 text-red-700 hover:bg-red-50">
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

      {formFor !== undefined && (
        <ProjectFormModal
          project={formFor}
          onClose={() => setFormFor(undefined)}
          onSaved={() => {
            setFormFor(undefined);
            load();
          }}
        />
      )}
      {deleting && (
        <DeleteProjectDialog
          project={deleting}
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
