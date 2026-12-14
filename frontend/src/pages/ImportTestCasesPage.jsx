import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download, Upload, CheckCircle2 } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import OptionBadge from '../components/OptionBadge.jsx';
import { importApi } from '../services/importApi.js';
import { storiesApi } from '../services/storiesApi.js';
import { getErrorMessage, getFieldErrors } from '../utils/errors.js';
import { testTypes, priorities } from '../utils/labels.js';

// The QA Trace fields a column can be matched to.
const FIELD_ROWS = [
  { field: 'scenario', label: 'Test scenario', required: true },
  { field: 'steps', label: 'Steps (all in one cell)', hint: 'Use this OR "Step (one per row)".' },
  { field: 'stepAction', label: 'Step (one per row)', hint: 'Use when each step has its own row.' },
  { field: 'stepExpected', label: 'Expected result of each step' },
  { field: 'expectedResult', label: 'Expected result (overall)' },
  { field: 'externalId', label: 'Test case ID in your file', hint: 'Only used to group rows.' },
  { field: 'story', label: 'Story (Jira key)', hint: 'Leave empty to use the default story below.' },
  { field: 'subtask', label: 'Subtask (Jira key)' },
  { field: 'preconditions', label: 'Preconditions' },
  { field: 'testData', label: 'Test data' },
  { field: 'testType', label: 'Test type' },
  { field: 'priority', label: 'Priority' },
  { field: 'automationSuitability', label: 'Automation suitability' },
  { field: 'automationStatus', label: 'Automation status' },
];

const selectClass = 'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm';
const primaryBtn = 'rounded-md bg-trace px-4 py-2 text-sm font-medium text-white hover:bg-trace-dark disabled:opacity-60';
const outlineBtn = 'rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50';

const stepNames = ['Upload file', 'Match columns', 'Review and import'];

function Stepper({ current }) {
  return (
    <ol className="mb-6 flex flex-wrap gap-4 text-sm">
      {stepNames.map((name, i) => (
        <li key={name} className={`flex items-center gap-2 ${i === current ? 'font-semibold text-trace-dark' : 'text-ink-700'}`}>
          <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${i <= current ? 'bg-trace text-white' : 'bg-slate-200'}`}>{i + 1}</span>
          {name}
        </li>
      ))}
    </ol>
  );
}

export default function ImportTestCasesPage() {
  const [step, setStep] = useState(0); // 0 upload, 1 mapping, 2 preview, 3 done
  const [stories, setStories] = useState([]);
  const [parsed, setParsed] = useState(null); // { fileName, headers, rows }
  const [mapping, setMapping] = useState({});
  const [storyId, setStoryId] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [selected, setSelected] = useState([]);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    storiesApi.list().then(setStories).catch((err) => setError(getErrorMessage(err)));
  }, []);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const data = await importApi.parse(file);
      setParsed(data);
      setMapping(data.suggestedMapping);
      setStep(1);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
      e.target.value = ''; // allows choosing the same file again
    }
  }

  const requestBody = () => ({
    storyId: storyId ? Number(storyId) : null,
    mapping,
    rows: parsed.rows,
  });

  async function handlePreview() {
    setBusy(true);
    setError(null);
    try {
      const { candidates: list } = await importApi.preview(requestBody());
      setCandidates(list);
      // Pre-select everything that is valid and not a suspected duplicate.
      setSelected(list.filter((c) => c.valid && !c.duplicate).map((c) => c.index));
      setStep(2);
    } catch (err) {
      const fields = getFieldErrors(err);
      setError(fields.mapping || getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleCommit() {
    setBusy(true);
    setError(null);
    try {
      setResult(await importApi.commit({ ...requestBody(), selected }));
      setStep(3);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const toggle = (index) => setSelected((sel) => (sel.includes(index) ? sel.filter((i) => i !== index) : [...sel, index]));
  const validCount = candidates.filter((c) => c.valid).length;
  const warnCount = candidates.filter((c) => c.valid && c.warnings.length > 0).length;
  const errorCount = candidates.length - validCount;
  const firstRow = parsed?.rows[0]?.cells ?? [];
  const needsStory = mapping.story == null;

  function reset() {
    setStep(0);
    setParsed(null);
    setCandidates([]);
    setSelected([]);
    setResult(null);
    setError(null);
  }

  return (
    <>
      <Link to="/test-cases" className="mb-4 inline-flex items-center gap-1 text-sm text-trace-dark hover:underline">
        <ArrowLeft size={16} aria-hidden="true" /> All test cases
      </Link>
      <PageHeader title="Import test cases" subtitle="Bring in developer-written test cases from an Excel (.xlsx) or CSV file. Nothing is saved until you confirm." />
      {step < 3 && <Stepper current={step} />}

      {error && <p role="alert" className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

      {/* STEP 1: upload */}
      {step === 0 && (
        <div className="max-w-2xl rounded-lg border border-slate-200 bg-white p-6">
          <label htmlFor="import-file" className="text-sm font-medium">Choose an .xlsx or .csv file (up to 5 MB, 1000 rows)</label>
<input id="import-file" type="file" accept=".xlsx,.csv" onChange={handleFile} disabled={busy} className="mt-2 block w-full text-sm file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-trace file:px-4 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-trace-dark" />          {busy && <p className="mt-3 text-sm text-ink-700">Reading the file...</p>}
          <p className="mt-4 text-sm text-ink-700">
            The first row must contain the column names. Only the first sheet of a workbook is read.
          </p>
          <a href={importApi.templateUrl} className="mt-4 inline-flex items-center gap-2 text-sm text-trace-dark hover:underline">
            <Download size={16} aria-hidden="true" /> Download a sample Excel template
          </a>
          <p className="mt-6 flex items-start gap-2 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <Upload size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            The file is read on your own computer by QA Trace. It is not sent to any outside service.
          </p>
        </div>
      )}

      {/* STEP 2: match columns */}
      {step === 1 && parsed && (
        <div className="space-y-4">
          <p className="text-sm text-ink-700">
            <strong>{parsed.fileName}</strong>: {parsed.rows.length} data rows, {parsed.headers.length} columns. We guessed the matches below. Please check them.
          </p>

          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-ink-700">
                <tr>
                  <th className="px-4 py-3 font-medium">QA Trace field</th>
                  <th className="px-4 py-3 font-medium">Column in your file</th>
                  <th className="px-4 py-3 font-medium">Example from first row</th>
                </tr>
              </thead>
              <tbody>
                {FIELD_ROWS.map(({ field, label, required, hint }) => (
                  <tr key={field} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-2">
                      <label htmlFor={`map-${field}`} className="font-medium">{label}{required && <span className="text-red-700"> *</span>}</label>
                      {hint && <p className="text-xs text-ink-700">{hint}</p>}
                    </td>
                    <td className="px-4 py-2 md:w-72">
                      <select
                        id={`map-${field}`}
                        className={selectClass}
                        value={mapping[field] ?? ''}
                        onChange={(e) => setMapping((m) => ({ ...m, [field]: e.target.value === '' ? null : Number(e.target.value) }))}
                      >
                        <option value="">Not in my file</option>
                        {parsed.headers.map((h, i) => <option key={i} value={i}>{h}</option>)}
                      </select>
                    </td>
                    <td className="max-w-xs truncate px-4 py-2 text-xs text-ink-700">
                      {mapping[field] != null ? firstRow[mapping[field]] || '(empty)' : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="max-w-md">
            <label htmlFor="default-story" className="text-sm font-medium">
              Default story {needsStory ? <span className="text-red-700">*</span> : '(used when a row has no story key)'}
            </label>
            <select id="default-story" className={`${selectClass} mt-1`} value={storyId} onChange={(e) => setStoryId(e.target.value)}>
              <option value="">{needsStory ? 'Choose a story...' : 'None'}</option>
              {stories.map((s) => <option key={s.id} value={s.id}>{s.jiraKey} - {s.title} ({s.project.key})</option>)}
            </select>
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={reset} className={outlineBtn}>Choose another file</button>
            <button type="button" onClick={handlePreview} disabled={busy} className={primaryBtn}>{busy ? 'Checking...' : 'Preview import'}</button>
          </div>
        </div>
      )}

      {/* STEP 3: preview */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4 text-sm">
            <span><strong>{candidates.length}</strong> test cases found</span>
            <span className="text-trace-dark"><strong>{validCount}</strong> ready</span>
            <span className="text-amber-800"><strong>{warnCount}</strong> with warnings</span>
            <span className="text-red-700"><strong>{errorCount}</strong> with errors (cannot be imported)</span>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-ink-700">
                <tr>
                  <th className="w-10 px-4 py-3"><span className="sr-only">Import</span></th>
                  <th className="px-4 py-3 font-medium">Row</th>
                  <th className="px-4 py-3 font-medium">Scenario</th>
                  <th className="px-4 py-3 font-medium">Story</th>
                  <th className="px-4 py-3 font-medium">Steps</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Priority</th>
                  <th className="px-4 py-3 font-medium">Issues</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((c) => (
                  <tr key={c.index} className={`border-b border-slate-100 align-top last:border-0 ${!c.valid ? 'bg-red-50/60' : c.warnings.length ? 'bg-amber-50/50' : ''}`}>
                    <td className="px-4 py-3">
                      <input type="checkbox" aria-label={`Import row ${c.rowNumbers[0]}`} checked={selected.includes(c.index)} disabled={!c.valid} onChange={() => toggle(c.index)} />
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs">{c.rowNumbers.length > 1 ? `${c.rowNumbers[0]}-${c.rowNumbers[c.rowNumbers.length - 1]}` : c.rowNumbers[0]}</td>
                    <td className="px-4 py-3">{c.scenario || <span className="text-ink-300">(empty)</span>}</td>
                    <td className="px-4 py-3 font-mono text-xs">{c.storyKey}</td>
                    <td className="px-4 py-3">{c.stepCount}</td>
                    <td className="px-4 py-3">{c.testType ? <OptionBadge options={testTypes} value={c.testType} /> : <span className="text-xs text-ink-700">Default</span>}</td>
                    <td className="px-4 py-3">{c.priority ? <OptionBadge options={priorities} value={c.priority} /> : <span className="text-xs text-ink-700">Default</span>}</td>
                    <td className="px-4 py-3 text-xs">
                      {c.errors.map((m, i) => <p key={`e${i}`} className="text-red-700">{m}</p>)}
                      {c.warnings.map((m, i) => <p key={`w${i}`} className="text-amber-800">{m}</p>)}
                      {c.valid && c.warnings.length === 0 && <span className="text-trace-dark">OK</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-ink-700">
            Suspected duplicates are not ticked by default. Imported test cases start as "Pending review" and "Not automated" (unless the file says otherwise), and get new IDs (TC001, TC002, ...).
          </p>

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setStep(1)} className={outlineBtn}>Back to column matching</button>
            <button type="button" onClick={handleCommit} disabled={busy || selected.length === 0} className={primaryBtn}>
              {busy ? 'Importing...' : `Import ${selected.length} test case${selected.length === 1 ? '' : 's'}`}
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: done */}
      {step === 3 && result && (
        <div className="max-w-xl rounded-lg border border-slate-200 bg-white p-6">
          <p className="flex items-center gap-2 text-lg font-semibold text-trace-dark">
            <CheckCircle2 size={22} aria-hidden="true" /> {result.imported} test case{result.imported === 1 ? '' : 's'} imported
          </p>
          {result.codes.length > 0 && (
            <p className="mt-2 text-sm text-ink-700">New IDs: {result.codes[0]}{result.codes.length > 1 ? ` to ${result.codes[result.codes.length - 1]}` : ''}. They are waiting in "Pending review".</p>
          )}
          {result.skippedInvalid > 0 && <p className="mt-2 text-sm text-red-700">{result.skippedInvalid} selected row(s) had errors and were skipped.</p>}
          <div className="mt-5 flex gap-2">
            <Link to="/test-cases" className={primaryBtn}>View test cases</Link>
            <button type="button" onClick={reset} className={outlineBtn}>Import another file</button>
          </div>
        </div>
      )}
    </>
  );
}
