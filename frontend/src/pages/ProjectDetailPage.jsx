import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Badge from '../components/Badge.jsx';
import ProjectFormModal from '../components/ProjectFormModal.jsx';
import DeleteProjectDialog from '../components/DeleteProjectDialog.jsx';
import { projectsApi } from '../services/projectsApi.js';
import { getErrorMessage } from '../utils/errors.js';
import { formatDate } from '../utils/format.js';

const statLabels = [
  ['stories', 'Stories'],
  ['subtasks', 'Subtasks'],
  ['acceptanceCriteria', 'Acceptance criteria'],
  ['testCases', 'Test cases'],
];

export default function ProjectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      setProject(await projectsApi.get(id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const back = (
    <Link to="/projects" className="mb-4 inline-flex items-center gap-1 text-sm text-trace-dark hover:underline">
      <ArrowLeft size={16} aria-hidden="true" /> All projects
    </Link>
  );

  if (error) {
    return (
      <>
        {back}
        <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      </>
    );
  }
  if (!project) return <p className="text-sm text-ink-700">Loading project...</p>;

  return (
    <>
      {back}
      <PageHeader title={project.name} subtitle={project.description || 'No description.'}>
        <div className="flex gap-2">
          <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50">
            <Pencil size={16} aria-hidden="true" /> Edit
          </button>
          <button type="button" onClick={() => setDeleting(true)} className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50">
            <Trash2 size={16} aria-hidden="true" /> Delete
          </button>
        </div>
      </PageHeader>

      <dl className="mb-6 flex flex-wrap gap-x-8 gap-y-2 text-sm">
        <div>
          <dt className="text-ink-700">Key</dt>
          <dd className="font-mono">{project.key}</dd>
        </div>
        <div>
          <dt className="text-ink-700">Status</dt>
          <dd>
            <Badge tone={project.status === 'ACTIVE' ? 'green' : 'grey'}>{project.status === 'ACTIVE' ? 'Active' : 'Archived'}</Badge>
          </dd>
        </div>
        <div>
          <dt className="text-ink-700">Created</dt>
          <dd>{formatDate(project.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-ink-700">Last updated</dt>
          <dd>{formatDate(project.updatedAt)}</dd>
        </div>
      </dl>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-ink-700">Project statistics</h2>
        <Link to={`/stories?projectId=${project.id}`} className="text-sm text-trace-dark hover:underline">
          View stories
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {statLabels.map(([field, label]) => (
          <div key={field} className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-ink-700">{label}</p>
            <p className="mt-1 text-3xl font-semibold">{project.stats[field]}</p>
          </div>
        ))}
      </div>

      {editing && (
        <ProjectFormModal
          project={project}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            load();
          }}
        />
      )}
      {deleting && <DeleteProjectDialog project={project} onClose={() => setDeleting(false)} onDeleted={() => navigate('/projects')} />}
    </>
  );
}
