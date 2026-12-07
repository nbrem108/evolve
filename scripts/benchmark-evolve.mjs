import fs from 'node:fs/promises';
import path from 'node:path';
import { loadEvolve } from './evolve-modules.mjs';
const live = process.argv.includes('--live');
const maxArg = process.argv.find((a) => a.startsWith('--max-usd='));
const maxUsd = Number(maxArg?.split('=')[1] ?? 15);
const caseArg = process.argv.find((a) => a.startsWith('--case='))?.split('=')[1];
if (!live) {
  console.log(
    'No model calls made. To run the three predeclared cases, provide OPENAI_API_KEY and use --live --max-usd=15. Optional: --case=food-waste. Results include failed and unresolved runs.',
  );
  process.exit(0);
}
const viaOpenRouter = !!process.env.OPENROUTER_API_KEY;
if (!viaOpenRouter && !process.env.OPENAI_API_KEY) {
  console.error('NOT RUN: set OPENROUTER_API_KEY (writer + Jev judge) or OPENAI_API_KEY. No live evidence has been generated.');
  process.exit(2);
}
if (!Number.isFinite(maxUsd) || maxUsd <= 0) throw new Error('Use a positive --max-usd ceiling.');
const e = await loadEvolve();
const casesFile = process.argv.find((a) => a.startsWith('--cases='))?.split('=')[1] ?? 'experiments/cases.json';
const cases = JSON.parse(await fs.readFile(casesFile, 'utf8')).filter(
  (c) => !caseArg || c.id === caseArg,
);
if (!cases.length) throw new Error('Unknown case ID.');
// --resume=<results dir> continues saved runs in place instead of starting fresh.
const resumeDir = process.argv.find((a) => a.startsWith('--resume='))?.split('=')[1];
const dir = resumeDir ?? path.join('experiments', 'results', new Date().toISOString().replace(/[:.]/g, '-'));
await fs.mkdir(dir, { recursive: true });
const raw = viaOpenRouter
  ? e.createOpenRouterReasoner(process.env.OPENROUTER_API_KEY)
  : e.createReasoner(process.env.OPENAI_API_KEY);
const judge = viaOpenRouter ? e.createJevJudge(process.env.OPENROUTER_API_KEY) : undefined;
const skipCompare = process.argv.includes('--no-compare');
let spent = 0;
const reason = async (instructions, input, schema, options = {}) => {
  const output = options.maxOutput ?? 12000;
  const inputEstimate = (instructions.length + input.length + JSON.stringify(schema).length) / 3;
  const reserved = (inputEstimate * 1.25 * 10) / 1e6 + (output * 50) / 1e6;
  if (spent + reserved > maxUsd)
    throw new Error(
      `Budget guard stopped before another call. Reported cost: $${spent.toFixed(3)}; conservative next-call estimate: $${reserved.toFixed(3)}.`,
    );
  try {
    const r = await raw(instructions, input, schema, options);
    spent += r.usage.cost;
    return r;
  } catch (error) {
    if (error.usage) spent += error.usage.cost;
    throw error;
  }
};
const manifest = {
  startedAt: new Date().toISOString(),
  model: viaOpenRouter ? `${e.WRITER_MODEL} (writer) + ${e.JUDGE_MODEL} (judge)` : 'gpt-6-astra',
  rubric: e.evaluationRubric,
  maxUsd,
  records: [],
  limitations: [
    'Three predeclared cases are a pilot, not a benchmark demonstrating general superiority.',
    'Astra generates and reviews; same-model bias remains.',
    'Held-out challenges are reserved for external human review and are not sent to the evolutionary engine or direct comparator.',
    'Actual cost comparability is checked; an output-token ceiling is not matched spend.',
    'Network failures may incur provider usage that is not reported.',
  ],
};
for (const item of cases) {
  const saved = resumeDir && (await fs.readFile(path.join(dir, item.id + '.json'), 'utf8').catch(() => null));
  let run = saved ? JSON.parse(saved) : e.blankRun(item.problem, item.constraints, item.success, 'live', -1);
  let error = null;
  const file = path.join(dir, item.id + '.json');
  try {
    for (let i = 0; i < 6 && !run.finalGeneration; i++) {
      run = await e.executeRun(run, 'evolve', reason, (r) => {
        run = structuredClone(r);
      }, judge);
      await fs.writeFile(file, JSON.stringify(run, null, 2));
      console.log(
        `${item.id}: generation ${run.generation}, ${run.population.filter((c) => c.status !== 'die').length} retained, ~$${run.usage.cost.toFixed(3)}`,
      );
    }
    if (run.decision.kind !== 'none' && !skipCompare) {
      run = await e.executeRun(run, 'compare', reason, (r) => {
        run = structuredClone(r);
      }, judge);
      run = await e.executeRun(run, 'review', reason, (r) => {
        run = structuredClone(r);
      }, judge);
    }
  } catch (err) {
    error = err.message;
    console.error(`${item.id}: ${error}`);
  }
  await fs.writeFile(file, JSON.stringify(run, null, 2));
  manifest.records.push({
    caseId: item.id,
    file,
    completed: run.generation === 6,
    error,
    decision: run.decision?.kind ?? null,
    spendComparison: e.comparableSpend(run),
    heldOutChallenge: item.heldOutChallenge,
    review: run.comparison?.review ?? null,
    reportedCost: run.usage.cost,
  });
  await fs.writeFile(
    path.join(dir, 'manifest.json'),
    JSON.stringify({ ...manifest, reportedTotalCost: spent }, null, 2),
  );
  if (error?.startsWith('Budget guard')) break;
}
console.log(
  `Saved all attempts to ${dir}. Reported total: ~$${spent.toFixed(3)}. Inspect failures and held-out tests before making any performance claim.`,
);
