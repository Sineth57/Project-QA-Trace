import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader.jsx';
import StatTile from '../components/StatTile.jsx';
import PercentBar from '../components/PercentBar.jsx';
import OptionBadge from '../components/OptionBadge.jsx';
import TraceabilityMatrix from '../components/TraceabilityMatrix.jsx';
import ScenarioCoveragePanel from '../components/ScenarioCoveragePanel.jsx';
import OverrideModal from '../components/OverrideModal.jsx';
import { coverageApi } from '../services/coverageApi.js';
import { projectsApi } from '../services/projectsApi.js';
import { getErrorMessage } from '../utils/errors.js';
import { coverageStatuses, testReviewStatuses } from '../utils/labels.js';

const selectClass = 'rounded-md border border-slate-300 bg-white px-3 py-2 text-sm';
const fmt = (v) => (v === null ? '-' : `${v}%`);

export default function CoveragePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const projectId = searchParams.get('projectId') || '';
  const storyId = searchParams.get('storyId') || '';

  const [projects, setProjects] = useState([]);
  const [summary, setSummary] = useState(null);
  const [matrix, setMatrix] = useState(null);
  const [scenarios, setScenarios] = useState(null); // whole project / all projects
  const [storyScenarios, setStoryScenarios] = useState(null); // the open story
  const [error, setError] = useState(null);
  const [busyKey, setBusyKey] = useState(null);
  const [overriding, setOverriding] = useState(null);

  useEffect(() => {
    projectsApi.list().then(setProjects).catch((err) => setError(getErrorMessage(err)));
  }, []);

  const loadSummary = useCallback(async () => {
    try {
      setSummary(await coverageApi.summary({ projectId: projectId || undefined }));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [projectId]);

  const loadMatrix = useCallback(async () => {
    if (!storyId) {
      setMatrix(null);
      return;
    }
    try {
      setMatrix(await coverageApi.matrix(storyId));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [storyId]);

  const loadScenarios = useCallback(async () => {
    try {
      setScenarios(await coverageApi.scenarios({ projectId: projectId || undefined }));
      setStoryScenarios(storyId ? await coverageApi.scenarios({ storyId }) : null);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [projectId, storyId]);

  useEffect(() => { loadSummary(); }, [loadSummary]);
  useEffect(() => { loadScenarios(); }, [loadScenarios]);
  useEffect(() => { loadMatrix(); }, [loadMatrix]);

  const setParam = (name, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(name, value); else next.delete(name);
    if (name === 'projectId') next.delete('storyId');
    setSearchParams(next);
  };

  async function handleToggle(criterion, testCase, shouldLink) {
    const key = `${criterion.id}-${testCase.id}`;
    setBusyKey(key);
    setError(null);
    try {
      if (shouldLink) await coverageApi.link(criterion.id, testCase.id);
      else await coverageApi.unlink(criterion.id, testCase.id);
      await Promise.all([loadMatrix(), loadSummary(), loadScenarios()]);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyKey(null);
    }
  }

  const t = summary?.totals;
  const m = summary?.metrics;

  return (
    <>
      <PageHeader title="Coverage & Traceability" subtitle="Which requirements have approved test cases, and which do not. Link test cases to acceptance criteria in the matrix." >
        <select aria-label="Filter by project" value={projectId} onChange={(e) => setParam('projectId', e.target.value)} className={selectClass}>
          <option value="">All projects</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.key})</option>)}
        </select>
      </PageHeader>

      {error && <p role="alert" className="mb-4 rounded-md bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      {!summary && !error && <p className="text-sm text-ink-700">Loading coverage...</p>}

      {summary && (
        <>
          <section aria-labelledby="req-heading">
            <h2 id="req-heading" className="mb-3 text-sm font-semibold text-ink-700">Requirement coverage</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <StatTile label="Requirement coverage" value={fmt(t.requirementCoverage)} hint={`${t.withApprovedTestCase} of ${t.criteria} criteria have at least one approved test case${t.overridden ? `. ${t.overridden} status(es) manually overridden (not counted in this %)` : ''}`} tone="text-trace-dark" />
              <StatTile label="Covered" value={t.covered} />
              <StatTile label="Partially covered" value={t.partiallyCovered} hint="Linked, none approved yet" />
              <StatTile label="Not covered" value={t.notCovered} />
              <StatTile label="Needs clarification" value={t.needsClarification} />
              <StatTile label="Not reviewed" value={t.notReviewed} hint="Pending review, no links" />
              <StatTile label="Test cases" value={t.testCases} />
              <StatTile label="Unlinked test cases" value={t.unlinkedTestCases} hint="Not linked to any criterion" />
            </div>
          </section>

          {scenarios && (
            <section aria-labelledby="scenario-heading" className="mt-8">
              <h2 id="scenario-heading" className="mb-3 text-sm font-semibold text-ink-700">Scenario coverage</h2>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <StatTile label="Scenario coverage" value={fmt(scenarios.totals.scenarioCoverage)} hint={`${scenarios.totals.coveredCategories} of ${scenarios.totals.applicableCategories} chosen categories have an approved test case`} tone="text-trace-dark" />
                <StatTile label="Criteria assessed" value={scenarios.totals.assessed} hint="Categories chosen by you" />
                <StatTile label="Not assessed" value={scenarios.totals.notAssessed} hint="No categories chosen yet; left out of the percentage" />
              </div>
            </section>
          )}

          <section aria-labelledby="metrics-heading" className="mt-8">
            <h2 id="metrics-heading" className="mb-3 text-sm font-semibold text-ink-700">Execution and automation (approved test cases only)</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              <StatTile label="Execution coverage" value={fmt(m.executionCoverage)} hint={`${m.executedApproved} of ${m.approvedTestCases} approved test cases have a Passed or Failed run`} tone="text-trace-dark" />
              <StatTile label="Automation coverage" value={fmt(m.automationCoverage)} hint={`${m.automatedApproved} of ${m.approvedTestCases} approved test cases are automated`} tone="text-trace-dark" />
              <StatTile label="Pass rate" value={fmt(m.passRate)} hint={`${m.latestPassed} passed, ${m.latestFailed} failed in the latest run of executed test cases`} />
              <StatTile label="Approved test cases" value={m.approvedTestCases} />
            </div>
          </section>

          <section aria-labelledby="stories-heading" className="mt-8">
            <h2 id="stories-heading" className="mb-3 text-sm font-semibold text-ink-700">By story (select one to open its matrix)</h2>
            {summary.stories.length === 0 ? (
              <p className="text-sm text-ink-700">No stories yet.</p>
            ) : (
              <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-ink-700">
                    <tr>
                      <th className="px-4 py-3 font-medium">Story</th>
                      <th className="px-4 py-3 text-right font-medium">Criteria</th>
                      <th className="px-4 py-3 text-right font-medium">Covered</th>
                      <th className="px-4 py-3 text-right font-medium">Partial</th>
                      <th className="px-4 py-3 text-right font-medium">Not covered</th>
                      <th className="px-4 py-3 font-medium">Requirement coverage</th>
                      <th className="px-4 py-3 text-right font-medium">Matrix</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.stories.map((s) => (
                      <tr key={s.id} className={`border-b border-slate-100 last:border-0 ${String(s.id) === storyId ? 'bg-trace-soft/50' : ''}`}>
                        <td className="px-4 py-3"><span className="font-mono text-xs">{s.jiraKey}</span> {s.title}</td>
                        <td className="px-4 py-3 text-right">{s.criteria}</td>
                        <td className="px-4 py-3 text-right">{s.covered}</td>
                        <td className="px-4 py-3 text-right">{s.partiallyCovered}</td>
                        <td className="px-4 py-3 text-right">{s.notCovered + s.notReviewed + s.needsClarification}</td>
                        <td className="px-4 py-3"><PercentBar value={s.requirementCoverage} /></td>
                        <td className="px-4 py-3 text-right">
                          <button type="button" onClick={() => setParam('storyId', String(s.id) === storyId ? '' : String(s.id))} className="text-trace-dark hover:underline">
                            {String(s.id) === storyId ? 'Hide' : 'Open'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {matrix && (
            <section aria-labelledby="matrix-heading" className="mt-8">
              <h2 id="matrix-heading" className="mb-1 text-sm font-semibold text-ink-700">
                Traceability matrix: {matrix.story.jiraKey} - {matrix.story.title}
              </h2>
              <p className="mb-3 text-xs text-ink-700">
                Requirement coverage of this story: <strong>{fmt(matrix.summary.requirementCoverage)}</strong>. Only approved test cases count towards coverage.
              </p>
              <TraceabilityMatrix matrix={matrix} busyKey={busyKey} onToggle={handleToggle} onOverride={setOverriding} />
            </section>
          )}

          {matrix && storyScenarios && (
            <section aria-labelledby="story-scenario-heading" className="mt-8">
              <h2 id="story-scenario-heading" className="mb-1 text-sm font-semibold text-ink-700">
                Scenario coverage: {matrix.story.jiraKey} - {matrix.story.title}
              </h2>
              <ScenarioCoveragePanel data={storyScenarios} onChanged={loadScenarios} />
            </section>
          )}

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <section aria-labelledby="gaps-heading">
              <h2 id="gaps-heading" className="mb-3 text-sm font-semibold text-ink-700">Criteria that need attention ({summary.attention.length})</h2>
              {summary.attention.length === 0 ? (
                <p className="rounded-md border border-dashed border-slate-300 bg-white p-4 text-sm text-ink-700">Every criterion is covered.</p>
              ) : (
                <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white text-sm">
                  {summary.attention.map((c) => (
                    <li key={c.id} className="flex items-start justify-between gap-3 px-4 py-3">
                      <div>
                        <span className="font-mono text-xs">{c.story.jiraKey} / {c.code}</span>
                        <p>{c.title}</p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <OptionBadge options={coverageStatuses} value={c.status} />
                        {c.isOverridden && <span className="text-xs font-medium text-sky-800">Manual override</span>}
                        <button type="button" onClick={() => setParam('storyId', String(c.storyId))} className="text-xs text-trace-dark hover:underline">Open matrix</button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="unlinked-heading">
              <h2 id="unlinked-heading" className="mb-3 text-sm font-semibold text-ink-700">Unlinked test cases ({summary.unlinkedTestCases.length})</h2>
              {summary.unlinkedTestCases.length === 0 ? (
                <p className="rounded-md border border-dashed border-slate-300 bg-white p-4 text-sm text-ink-700">Every test case is linked to a criterion.</p>
              ) : (
                <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white text-sm">
                  {summary.unlinkedTestCases.map((tc) => (
                    <li key={tc.id} className="flex items-start justify-between gap-3 px-4 py-3">
                      <div>
                        <span className="font-mono text-xs">{tc.story.jiraKey} / {tc.code}</span>
                        <p><Link to={`/test-cases/${tc.id}`} className="text-trace-dark hover:underline">{tc.scenario}</Link></p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <OptionBadge options={testReviewStatuses} value={tc.reviewStatus} />
                        <button type="button" onClick={() => setParam('storyId', String(tc.story.id))} className="text-xs text-trace-dark hover:underline">Open matrix</button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      {overriding && (
        <OverrideModal
          criterion={overriding}
          onClose={() => setOverriding(null)}
          onSaved={async () => {
            setOverriding(null);
            await Promise.all([loadMatrix(), loadSummary(), loadScenarios()]);
          }}
        />
      )}
    </>
  );
}
