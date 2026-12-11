import { useEffect, useState } from 'react';
import ConfirmDialog from './ConfirmDialog.jsx';
import { projectsApi } from '../services/projectsApi.js';
import { getErrorMessage } from '../utils/errors.js';

// Loads the real counts first, so you see exactly what will be deleted.
export default function DeleteProjectDialog({ project, onClose, onDeleted }) {
  const [stats, setStats] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    projectsApi
      .get(project.id)
      .then((p) => setStats(p.stats))
      .catch((err) => setError(getErrorMessage(err)));
  }, [project.id]);

  async function handleConfirm() {
    setBusy(true);
    setError(null);
    try {
      await projectsApi.remove(project.id);
      onDeleted(project);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  const hasData = stats && Object.values(stats).some((n) => n > 0);

  return (
    <ConfirmDialog
      title="Delete project?"
      confirmLabel="Delete project"
      busy={busy || !stats}
      error={error}
      onConfirm={handleConfirm}
      onCancel={onClose}
    >
      <p>
        You are about to delete <strong>{project.name}</strong> ({project.key}). This cannot be undone.
      </p>
      {!stats && !error && <p>Checking what is inside this project...</p>}
      {stats && hasData && (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-amber-900">
          This will also permanently delete {stats.stories} stories, {stats.subtasks} subtasks,{' '}
          {stats.acceptanceCriteria} acceptance criteria and {stats.testCases} test cases.
        </p>
      )}
      {stats && !hasData && <p>This project is empty, so nothing else will be deleted.</p>}
    </ConfirmDialog>
  );
}
