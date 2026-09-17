import { defaultView, sanitizeView, type View } from './view';

export type Status = 'born' | 'survive' | 'weaken' | 'die' | 'mutate' | 'merge';
export type Change = {
  parentId: string;
  weakness: string;
  before: string;
  after: string;
  tradeoff: string;
  test: string;
};
export type ConstraintCheck = { constraint: string; verdict: 'met' | 'violated' | 'unknown'; reason: string };
export type Candidate = {
  id: string;
  name: string;
  thesis: string;
  mechanism: string;
  assumptions: string[];
  advantages: string[];
  vulnerabilities: string[];
  dependencies: string[];
  traits: string[];
  parents: string[];
  role: 'mainstream' | 'contrarian' | 'reframe';
  scores: Record<string, number>;
  reasoning: string;
  generation: number;
  status: Status;
  preserved: boolean;
  similarity: number;
  selection: number;
  changes?: Change[];
  constraintChecks?: ConstraintCheck[];
  fatalFlaws?: string[];
  uncertainty?: 'low' | 'medium' | 'high';
  selectionReason?: string;
  outcome?: Conclusion | null;
};
export type Event = {
  generation: number;
  type: string;
  title: string;
  detail: string;
  candidateIds: string[];
};
export type Usage = { calls: number; input: number; output: number; cost: number };
export const emptyUsage = (): Usage => ({ calls: 0, input: 0, output: 0, cost: 0 });
export const sumUsage = (a: Usage, b: Usage): Usage => ({
  calls: a.calls + b.calls,
  input: a.input + b.input,
  output: a.output + b.output,
  cost: a.cost + b.cost,
});
export type Conclusion = {
  why: string;
  ancestors: string;
  inherited: string;
  assumptions: string;
  killer: string;
  experiment: string;
  comparison: string;
  improved: boolean;
};
/** What the model proposes for the next round; every field is clamped by the app. */
export type Plan = {
  generation: number;
  focus: string;
  rationale: string;
  shock: boolean;
  target: number;
  addDimensions: string[];
  retireDimensions: string[];
  stopRequested: boolean;
  stopReason: string;
  stopGranted: boolean;
  stopRefusal?: string;
};
export type Decision = {
  kind: 'single' | 'fork' | 'none';
  candidateIds: string[];
  explanation: string;
  nextTest: string;
};
export type Answer = { mechanism: string; assumptions: string[]; risks: string[]; experiment: string };
export type Verdict = {
  choice: 'A' | 'B' | 'tie' | 'neither' | 'inconclusive';
  reason: string;
  constraintFindings: string;
  failureFindings: string;
  experimentFindings: string;
  limitations: string;
};
export type Comparison = {
  direct: Answer;
  answers: { A: Answer; B: Answer };
  evolvedLabel: 'A' | 'B';
  humanChoice: 'A' | 'B' | 'tie' | 'neither' | null;
  revealed: boolean;
  review: Verdict | null;
  usage: Usage;
  reviewUsage: Usage;
  outputAllowance: number;
  scopeChanged: boolean;
  status: 'ready' | 'reviewed';
  comparedId?: string;
  fromFork?: boolean;
};
export type Run = {
  id: string;
  problem: string;
  constraints: string[];
  initialConstraints: string[];
  success: string;
  mode: 'demo' | 'live';
  preset: number;
  generation: number;
  population: Candidate[];
  history: Candidate[][];
  events: Event[];
  baseline: string;
  usage: Usage;
  baselineUsage: Usage;
  evolutionUsage: Usage;
  controlUsage: Usage;
  decision: Decision | null;
  comparison: Comparison | null;
  conclusion: Conclusion | null;
  steering: string[];
  dimensions: string[];
  /** The accepted plan for each round after the first. */
  plans: Plan[];
  /** Set to the round number that resolved the run; null while it is still running. */
  finalGeneration: number | null;
  /** Hard ceiling on rounds, so a planned run cannot spend without bound. */
  maxRounds: number;
  /** One model-chosen view per completed generation, index 0 = generation 1. */
  views: View[];
};
export const dimensions = [
  'Feasibility',
  'Novelty',
  'Impact',
  'Economics',
  'Behavior fit',
  'Resilience',
  'Constraints',
];
export const phases = ['Generate', 'Challenge', 'Eliminate', 'Mutate + combine', 'Stress-test', 'Resolve'];
/**
 * Round labels for the strip. A planned run names its own rounds from the accepted
 * focus; demo runs keep the authored six-phase arc.
 */
export function roundLabels(run: Run): string[] {
  if (!run.plans?.length) return phases;
  const short = (focus: string) => {
    const first = focus.split(/[.;:]/)[0].trim();
    return first.length > 26 ? first.slice(0, 24).trimEnd() + '…' : first || 'Next round';
  };
  return ['Generate', ...run.plans.map((p) => (p.stopGranted ? 'Resolve' : short(p.focus)))];
}
export const uid = () => globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
export function similarity(a: Candidate, b: Candidate) {
  const x = new Set(a.assumptions.flatMap((s) => s.toLowerCase().match(/\b\w{4,}\b/g) ?? []));
  const y = new Set(b.assumptions.flatMap((s) => s.toLowerCase().match(/\b\w{4,}\b/g) ?? []));
  return [...x].filter((t) => y.has(t)).length / Math.max(1, new Set([...x, ...y]).size);
}
export const hasFatalFailure = (c: Candidate) =>
  !!c.fatalFlaws?.length || !!c.constraintChecks?.some((x) => x.verdict === 'violated');
export function selectPopulation(
  pop: Candidate[],
  generation: number,
  target: number,
  allowOpenOutcome = false,
  /** True on the round that resolves the run, where zero, one or several may survive. */
  resolve = generation === 6,
) {
  const ranked = pop
    .map((c) => {
      const scores = Object.fromEntries(
        Object.entries(c.scores).map(([k, v]) => [k, Math.max(0, Math.min(100, Number.isFinite(v) ? v : 0))]),
      );
      const sim = Math.max(0, ...pop.filter((p) => p.id !== c.id).map((p) => similarity(c, p)));
      const vals = Object.values(scores);
      return {
        ...c,
        scores,
        similarity: sim,
        selection:
          vals.reduce((a, b) => a + b, 0) / Math.max(vals.length, 1) -
          sim * (generation < 4 ? 24 : 8) +
          (c.preserved ? 8 : 0),
      };
    })
    .sort((a, b) => b.selection - a.selection);
  const eligible = ranked.filter((c) => !hasFatalFailure(c));
  let chosen = eligible.slice(0, target);
  if (resolve && allowOpenOutcome) {
    const a = eligible[0],
      b = eligible[1];
    chosen = a ? [a] : [];
    // A fork must be earned: either the two are genuinely close, or a real
    // unresolved question sits behind a merely narrow lead. A wide lead resolves
    // to one candidate however uncertain the model says it is.
    const gap = a && b ? a.selection - b.selection : Infinity;
    const openQuestion = a?.uncertainty === 'high' || a?.constraintChecks?.some((x) => x.verdict === 'unknown');
    if (
      a &&
      b &&
      (gap <= 4 || (gap <= 10 && openQuestion)) &&
      a.mechanism.trim().toLowerCase() !== b.mechanism.trim().toLowerCase()
    )
      chosen.push(b);
  }
  const keep = new Set(chosen.map((c) => c.id));
  const protectedIds = new Set<string>();
  if (generation < 4) {
    for (const role of ['contrarian', 'reframe']) {
      const special = eligible.find((c) => c.role === role);
      if (special) {
        protectedIds.add(special.id);
        if (!keep.has(special.id)) {
          const removable = [...eligible]
            .reverse()
            .find((c) => keep.has(c.id) && c.role === 'mainstream' && !protectedIds.has(c.id));
          if (removable) keep.delete(removable.id);
          keep.add(special.id);
        }
      }
    }
    const uncertain = eligible.find(
      (c) => c.uncertainty === 'high' && c.similarity < 0.35 && !keep.has(c.id),
    );
    if (uncertain) {
      const removable = [...eligible].reverse().find((c) => keep.has(c.id) && !protectedIds.has(c.id));
      if (removable) {
        keep.delete(removable.id);
        keep.add(uncertain.id);
        protectedIds.add(uncertain.id);
      }
    }
  }
  return pop.map((c) => {
    const r = ranked.find((p) => p.id === c.id)!;
    const rejected = hasFatalFailure(r);
    return {
      ...r,
      status: keep.has(c.id) ? (r.status === 'born' && generation > 1 ? 'survive' : r.status) : 'die',
      selectionReason: rejected
        ? 'Rejected for an explicit constraint violation or fatal flaw. Its useful traits remain available.'
        : protectedIds.has(c.id)
          ? 'Given another generation to test a different framing or an uncertain, independent mechanism.'
          : keep.has(c.id)
            ? 'Retained under the current selection heuristic. This is not evidence of real-world validity.'
            : 'Not retained under the current assumptions. Useful mechanisms remain available for inheritance.',
    } as Candidate;
  });
}
export function blankRun(
  problem: string,
  constraints: string[],
  success: string,
  mode: 'demo' | 'live',
  preset: number,
): Run {
  return {
    id: uid(),
    problem,
    constraints: [...new Set(constraints)],
    initialConstraints: [...new Set(constraints)],
    success,
    mode,
    preset,
    generation: 0,
    population: [],
    history: [],
    events: [],
    baseline: '',
    usage: emptyUsage(),
    baselineUsage: emptyUsage(),
    evolutionUsage: emptyUsage(),
    controlUsage: emptyUsage(),
    decision: null,
    comparison: null,
    conclusion: null,
    steering: [],
    dimensions,
    views: [],
    plans: [],
    finalGeneration: null,
    maxRounds: 8,
  };
}
export function validateDescent(run: Run, candidates: Candidate[]) {
  const previous = new Map(run.history.flat().map((c) => [c.id, c]));
  for (const c of candidates) {
    if (c.parents.some((id) => !previous.has(id)))
      throw new Error('A candidate referenced an unknown ancestor.');
    if (run.generation === 0) {
      if (c.parents.length) throw new Error('Initial candidates cannot have ancestors.');
      continue;
    }
    if (!c.parents.length) throw new Error('A descendant omitted its ancestry.');
    if (c.status === 'merge' && new Set(c.parents).size < 2)
      throw new Error('Crossbreeding requires at least two ancestors.');
    if ((c.status === 'mutate' || c.status === 'merge') && !c.changes?.length)
      throw new Error('A changed candidate must identify the weakness it addresses.');
    for (const change of c.changes ?? []) {
      const p = previous.get(change.parentId);
      if (!p || !c.parents.includes(p.id)) throw new Error('A change referenced an unrelated ancestor.');
      if (change.before !== p.mechanism || change.after !== c.mechanism)
        throw new Error('A change record does not match the actual mechanisms.');
      if (change.before.trim().toLowerCase() === change.after.trim().toLowerCase())
        throw new Error('A mutation renamed an unchanged mechanism.');
      if (!change.weakness.trim() || !change.tradeoff.trim() || !change.test.trim())
        throw new Error('A mutation omitted its weakness, tradeoff, or test.');
    }
    if (
      (c.status === 'mutate' || c.status === 'merge') &&
      c.parents.some(
        (id) => previous.get(id)?.mechanism.trim().toLowerCase() === c.mechanism.trim().toLowerCase(),
      )
    )
      throw new Error('A claimed mutation or crossbreed did not change its mechanism.');
  }
}
export function resolveDecision(population: Candidate[]): Decision {
  const alive = population.filter((c) => c.status !== 'die');
  if (!alive.length)
    return {
      kind: 'none',
      candidateIds: [],
      explanation:
        'No final candidate passed the stated failure gates. A high average score cannot override an explicit constraint violation.',
      nextTest:
        'Inspect the rejected approaches. Test whether their blocking assumptions can change before investing in a solution.',
    };
  if (alive.length > 1)
    return {
      kind: 'fork',
      candidateIds: alive.map((c) => c.id),
      explanation:
        'Two different approaches remain plausible. Their evaluated tradeoffs or unresolved assumptions do not justify a single winner.',
      nextTest: alive
        .map((c) => `${c.name}: ${c.outcome?.experiment ?? 'Test its most uncertain assumption.'}`)
        .join('\n\n'),
    };
  return {
    kind: 'single',
    candidateIds: [alive[0].id],
    explanation:
      'One approach remains under the current selection rules. Survival is provisional and its assumptions still need a real-world test.',
    nextTest: alive[0].outcome?.experiment ?? 'Test the most uncertain assumption before committing.',
  };
}
export function appendGeneration(
  run: Run,
  candidates: Candidate[],
  events: Event[],
  conclusion: Conclusion | null = null,
  /** The model's proposed layout, unvalidated. Sanitized here, once ids exist. */
  proposedView: unknown = null,
  /** Planned runs supply the round size and say when the run resolves. */
  options: { target?: number; resolve?: boolean } = {},
): Run {
  const generation = run.generation + 1;
  if (run.mode === 'live') validateDescent(run, candidates);
  const ids = new Set(run.history.flat().map((c) => c.id));
  const prepared = candidates.map((c) => ({
    ...c,
    id: uid(),
    generation,
    parents: c.parents.filter((p) => ids.has(p)),
    preserved: !!c.preserved,
  }));
  // Demo runs and any caller without a plan keep the original fixed schedule.
  const target = options.target ?? [8, 6, 4, 3, 2, 1][generation - 1] ?? 1;
  const resolve = options.resolve ?? generation === 6;
  const population = selectPopulation(prepared, generation, target, run.mode === 'live', resolve);
  const next = {
    ...run,
    generation,
    population,
    history: [...run.history, population],
    events: [...run.events, ...events],
    conclusion,
    // Every generation carries a view; the model's own layout when it supplied a
    // usable one, the default otherwise, so demo and live runs render the same way.
    views: [
      ...(run.views ?? []),
      sanitizeView(proposedView, population, run.dimensions) ?? defaultView(population, run.dimensions),
    ],
  };
  if (resolve) {
    next.decision = resolveDecision(population);
    next.finalGeneration = generation;
  }
  return next;
}
export function comparisonBudget(run: Run) {
  return Math.max(1024, Math.min(72000, Math.round(run.evolutionUsage.output)));
}
export function comparableSpend(run: Run) {
  if (!run.comparison || !run.evolutionUsage.cost) return null;
  const ratio = run.comparison.usage.cost / run.evolutionUsage.cost;
  return { ratio, comparable: ratio >= 0.8 && ratio <= 1.25 };
}
