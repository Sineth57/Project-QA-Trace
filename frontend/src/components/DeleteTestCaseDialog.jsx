import { useState } from 'react';
import ConfirmDialog from './ConfirmDialog.jsx';
import { testCasesApi } from '../services/testCasesApi.js';
import { getErrorMessage } from '../utils/errors.js';

// Deletes one test case (testCase) or several (ids + count, used by bulk delete).
export default function DeleteTestCaseDialog({ testCase, ids, onClose, onDeleted }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const bulk = Boolean(ids);

  async function handleConfirm() {
    setBusy(true);
    setError(null);
    try {
      if (bulk) await testCasesApi.bulkDelete(ids);
      else await testCasesApi.remove(testCase.id);
      onDeleted();
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <ConfirmDialog title={bulk ? 'Delete selected test cases?' : 'Delete test case?'} confirmLabel="Delete" busy={busy} error={error} onConfirm={handleConfirm} onCancel={onClose}>
      {bulk ? (
        <p>You are about to delete <strong>{ids.length}</strong> test cases and all their steps. This cannot be undone.</p>
      ) : (
        <p>You are about to delete <strong>{testCase.code}</strong> - {testCase.scenario}, including its steps. This cannot be undone.</p>
      )}
    </ConfirmDialog>
  );
}
