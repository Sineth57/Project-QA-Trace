import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import StoryFormModal from '../components/StoryFormModal.jsx';
import DeleteStoryDialog from '../components/DeleteStoryDialog.jsx';
import SubtaskFormModal from '../components/SubtaskFormModal.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import OptionBadge from '../components/OptionBadge.jsx';
import CriteriaFormModal from '../components/CriteriaFormModal.jsx';
import DeleteCriteriaDialog from '../components/DeleteCriteriaDialog.jsx';
import { priorities, criteriaReviewStatuses } from '../utils/labels.js';
import { storiesApi, subtasksApi } from '../services/storiesApi.js';
import { getErrorMessage } from '../utils/errors.js';

function InfoBlock({ label, text }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-700">{label}</h3>
      <p className="mt-1 whitespace-pre-wrap text-sm">{text || <span className="text-ink-300">Not provided</span>}</p>
    </div>
  );
}

export default function StoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [story, setStory] = useState(null);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [subtaskForm, setSubtaskForm] = useState(undefined); // undefined = closed, null = new, object = edit
  const [subtaskDelete, setSubtaskDelete] = useState(null);
  const [subtaskBusy, setSubtaskBusy] = useState(false);
  const [subtaskError, setSubtaskError] = useState(null);
  const [criteriaForm, setCriteriaForm] = useState(undefined); // undefined = closed, null = new, object = edit
  const [criteriaDelete, setCriteriaDelete] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setStory(await storiesApi.get(id));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function confirmSubtaskDelete() {
    setSubtaskBusy(true);
    setSubtaskError(null);
    try {
      await subtasksApi.remove(subtaskDelete.id);
      setSubtaskDelete(null);
      setSubtaskBusy(false);
      load();
    } catch (err) {
      setSubtaskError(getErrorMessage(err));
      setSubtaskBusy(false);
    }
  }

  const back = (
    <Link to="/stories" className="mb-4 inline-flex items-center gap-1 text-sm text-trace-dark hover:underline">
      <ArrowLeft size={16} aria-hidden="true" /> All stories
    </Link>
  );

  if (error) {
    return (
      <>
        {back}
        <p role="alert" className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>
      </>
    );
  }
  if (!story) return <p className="text-sm text-ink-700">Loading story...</p>;

  return (
    <>
      {back}
      <PageHeader title={`${story.jiraKey}: ${story.title}`} subtitle={`Project: ${story.project.name} (${story.project.key})`}>
        <div className="flex gap-2">
          <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50">
            <Pencil size={16} aria-hidden="true" /> Edit
          </button>
          <button type="button" onClick={() => setDeleting(true)} className="inline-flex items-center gap-2 rounded-md border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50">
            <Trash2 size={16} aria-hidden="true" /> Delete
          </button>
        </div>
      </PageHeader>

      <div className="mb-6 space-y-4 rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-ink-700">Status</span> <StatusBadge status={story.status} />
        </div>
        <InfoBlock label="User story" text={story.userStory} />
        <InfoBlock label="Description" text={story.description} />
        <InfoBlock label="Scope" text={story.scope} />
      </div>

      <section aria-labelledby="subtasks-heading" className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="subtasks-heading" className="text-sm font-semibold text-ink-700">Subtasks ({story.subtasks.length})</h2>
          <button type="button" onClick={() => setSubtaskForm(null)} className="inline-flex items-center gap-2 rounded-md bg-trace px-3 py-1.5 text-sm font-medium text-white hover:bg-trace-dark">
            <Plus size={16} aria-hidden="true" /> Add subtask
          </button>
        </div>

        {story.subtasks.length === 0 ? (
          <EmptyState title="No subtasks yet" text="Add the Jira subtasks that belong to this story." />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-ink-700">
                <tr>
                  <th className="px-4 py-3 font-medium">Jira key</th>
                  <th className="px-4 py-3 font-medium">Subtask</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {story.subtasks.map((t) => (
                  <tr key={t.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3 font-mono text-xs">{t.jiraKey}</td>
                    <td className="px-4 py-3">
                      {t.title}
                      {t.description && <p className="mt-0.5 max-w-md truncate text-xs text-ink-700">{t.description}</p>}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button type="button" aria-label={`Edit ${t.jiraKey}`} onClick={() => setSubtaskForm(t)} className="rounded p-1.5 text-ink-700 hover:bg-slate-100">
                          <Pencil size={16} aria-hidden="true" />
                        </button>
                        <button type="button" aria-label={`Delete ${t.jiraKey}`} onClick={() => setSubtaskDelete(t)} className="rounded p-1.5 text-red-700 hover:bg-red-50">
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
      </section>

      <section aria-labelledby="criteria-heading" className="mb-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="criteria-heading" className="text-sm font-semibold text-ink-700">Acceptance criteria ({story.acceptanceCriteria.length})</h2>
          <button type="button" onClick={() => setCriteriaForm(null)} className="inline-flex items-center gap-2 rounded-md bg-trace px-3 py-1.5 text-sm font-medium text-white hover:bg-trace-dark">
            <Plus size={16} aria-hidden="true" /> Add criterion
          </button>
        </div>

        {story.acceptanceCriteria.length === 0 ? (
          <EmptyState title="No acceptance criteria yet" text="Add the requirements of this story one by one." />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-ink-700">
                <tr>
                  <th className="px-4 py-3 font-medium">ID</th>
                  <th className="px-4 py-3 font-medium">Criterion</th>
                  <th className="px-4 py-3 font-medium">Priority</th>
                  <th className="px-4 py-3 font-medium">Review</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {story.acceptanceCriteria.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3 font-mono text-xs">{c.code}</td>
                    <td className="px-4 py-3">
                      {c.title}
                      {c.expectedBehavior && <p className="mt-0.5 max-w-md truncate text-xs text-ink-700">Expected: {c.expectedBehavior}</p>}
                    </td>
                    <td className="px-4 py-3"><OptionBadge options={priorities} value={c.priority} /></td>
                    <td className="px-4 py-3"><OptionBadge options={criteriaReviewStatuses} value={c.reviewStatus} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <button type="button" aria-label={`Edit ${c.code}`} onClick={() => setCriteriaForm(c)} className="rounded p-1.5 text-ink-700 hover:bg-slate-100"><Pencil size={16} aria-hidden="true" /></button>
                        <button type="button" aria-label={`Delete ${c.code}`} onClick={() => setCriteriaDelete(c)} className="rounded p-1.5 text-red-700 hover:bg-red-50"><Trash2 size={16} aria-hidden="true" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4">
        <div>
          <p className="text-sm text-ink-700">Test cases</p>
          <p className="mt-1 text-2xl font-semibold">{story._count.testCases}</p>
        </div>
        <Link to={`/test-cases?storyId=${story.id}`} className="text-sm text-trace-dark hover:underline">
          View test cases
        </Link>
      </div>

      {editing && (
        <StoryFormModal
          story={story}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            load();
          }}
        />
      )}
      {deleting && <DeleteStoryDialog story={story} onClose={() => setDeleting(false)} onDeleted={() => navigate('/stories')} />}
      {subtaskForm !== undefined && (
        <SubtaskFormModal
          storyId={story.id}
          subtask={subtaskForm}
          onClose={() => setSubtaskForm(undefined)}
          onSaved={() => {
            setSubtaskForm(undefined);
            load();
          }}
        />
      )}
      {criteriaForm !== undefined && (
        <CriteriaFormModal
          storyId={story.id}
          criteria={criteriaForm}
          onClose={() => setCriteriaForm(undefined)}
          onSaved={() => {
            setCriteriaForm(undefined);
            load();
          }}
        />
      )}
      {criteriaDelete && (
        <DeleteCriteriaDialog
          criteria={criteriaDelete}
          onClose={() => setCriteriaDelete(null)}
          onDeleted={() => {
            setCriteriaDelete(null);
            load();
          }}
        />
      )}
      {subtaskDelete && (
        <ConfirmDialog
          title="Delete subtask?"
          confirmLabel="Delete subtask"
          busy={subtaskBusy}
          error={subtaskError}
          onConfirm={confirmSubtaskDelete}
          onCancel={() => {
            setSubtaskDelete(null);
            setSubtaskError(null);
          }}
        >
          <p>
            You are about to delete <strong>{subtaskDelete.jiraKey}</strong> - {subtaskDelete.title}.
          </p>
          <p>Test cases linked to this subtask are kept; they stay on the story.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
