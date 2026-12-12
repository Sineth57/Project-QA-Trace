import { useState } from 'react';
import ConfirmDialog from './ConfirmDialog.jsx';
import { storiesApi } from '../services/storiesApi.js';
import { getErrorMessage } from '../utils/errors.js';

// "story" must include _count (the list and detail APIs both return it).
export default function DeleteStoryDialog({ story, onClose, onDeleted }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const { subtasks, acceptanceCriteria, testCases } = story._count;
  const hasData = subtasks + acceptanceCriteria + testCases > 0;

  async function handleConfirm() {
    setBusy(true);
    setError(null);
    try {
      await storiesApi.remove(story.id);
      onDeleted(story);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <ConfirmDialog title="Delete story?" confirmLabel="Delete story" busy={busy} error={error} onConfirm={handleConfirm} onCancel={onClose}>
      <p>
        You are about to delete <strong>{story.jiraKey}</strong> - {story.title}. This cannot be undone.
      </p>
      {hasData ? (
        <p className="rounded-md bg-amber-50 px-3 py-2 text-amber-900">
          This will also permanently delete {subtasks} subtasks, {acceptanceCriteria} acceptance criteria and {testCases} test cases.
        </p>
      ) : (
        <p>This story is empty, so nothing else will be deleted.</p>
      )}
    </ConfirmDialog>
  );
}
