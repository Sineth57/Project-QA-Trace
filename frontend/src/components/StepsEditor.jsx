import { ArrowUp, ArrowDown, Plus, Trash2 } from 'lucide-react';

const inputClass = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-trace';

// Edits an ordered list of steps: [{ action, expectedResult }, ...].
// The step number is just the position in the list.
export default function StepsEditor({ steps, onChange, errors = {} }) {
  const update = (index, field, value) =>
    onChange(steps.map((s, i) => (i === index ? { ...s, [field]: value } : s)));
  const remove = (index) => onChange(steps.filter((_, i) => i !== index));
  const add = () => onChange([...steps, { action: '', expectedResult: '' }]);
  const move = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= steps.length) return;
    const copy = [...steps];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChange(copy);
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Test steps</span>
        <button type="button" onClick={add} className="inline-flex items-center gap-1 text-sm text-trace-dark hover:underline">
          <Plus size={14} aria-hidden="true" /> Add step
        </button>
      </div>
      <ol className="mt-2 space-y-3">
        {steps.map((step, i) => (
          <li key={i} className="rounded-md border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-start gap-3">
              <span className="mt-2 w-6 shrink-0 text-sm font-semibold text-ink-700">{i + 1}.</span>
              <div className="grid flex-1 gap-2 md:grid-cols-2">
                <div>
                  <input aria-label={`Step ${i + 1} action`} placeholder="Action" className={inputClass} value={step.action} onChange={(e) => update(i, 'action', e.target.value)} />
                  {errors[`steps.${i}.action`] && <p className="mt-1 text-xs text-red-700">{errors[`steps.${i}.action`]}</p>}
                </div>
                <input aria-label={`Step ${i + 1} expected result`} placeholder="Expected result (optional)" className={inputClass} value={step.expectedResult} onChange={(e) => update(i, 'expectedResult', e.target.value)} />
              </div>
              <div className="flex shrink-0 gap-0.5">
                <button type="button" aria-label={`Move step ${i + 1} up`} onClick={() => move(i, -1)} disabled={i === 0} className="rounded p-1.5 hover:bg-white disabled:opacity-30"><ArrowUp size={15} aria-hidden="true" /></button>
                <button type="button" aria-label={`Move step ${i + 1} down`} onClick={() => move(i, 1)} disabled={i === steps.length - 1} className="rounded p-1.5 hover:bg-white disabled:opacity-30"><ArrowDown size={15} aria-hidden="true" /></button>
                <button type="button" aria-label={`Remove step ${i + 1}`} onClick={() => remove(i)} disabled={steps.length === 1} className="rounded p-1.5 text-red-700 hover:bg-white disabled:opacity-30"><Trash2 size={15} aria-hidden="true" /></button>
              </div>
            </div>
          </li>
        ))}
      </ol>
      {errors.steps && <p className="mt-1 text-xs text-red-700">{errors.steps}</p>}
    </div>
  );
}
