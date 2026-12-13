import { useState } from 'react';
import ConfirmDialog from './ConfirmDialog.jsx';
import { criteriaApi } from '../services/criteriaApi.js';
import { getErrorMessage } from '../utils/errors.js';

export default function DeleteCriteriaDialog({ criteria, onClose, onDeleted }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function handleConfirm() {
    setBusy(true);
    setError(null);
    try {
      await criteriaApi.remove(criteria.id);
      onDeleted(criteria);
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <ConfirmDialog title="Delete acceptance criterion?" confirmLabel="Delete criterion" busy={busy} error={error} onConfirm={handleConfirm} onCancel={onClose}>
      <p>
        You are about to delete <strong>{criteria.code}</strong> - {criteria.title}. This cannot be undone.
      </p>
      <p>Test cases are not deleted, but later their links to this criterion will be removed.</p>
    </ConfirmDialog>
  );
}
