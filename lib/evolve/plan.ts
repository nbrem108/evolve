import { Candidate, Plan, Run } from './engine';

// The model proposes what the next round should do. Everything it proposes is clamped
// here, because the incentives run one way: a model asked whether it is finished can
// always answer yes, and a model asked how many ideas to keep can always keep its own.

export const MIN_ROUNDS = 3;
export const MIN_DIMENSIONS = 3;
export const MAX_DIMENSIONS = 7;

/** Raw, unvalidated plan fields as the model returns them. */
export type ProposedPlan = {
  focus?: unknown;
  rationale?: unknown;
  shock?: unknown;
  target?: unknown;
  addDimensions?: unknown;
  retireDimensions?: unknown;
  stopRequested?: unknown;
  stopReason?: unknown;
};

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const strList = (v: unknown, max: number) =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').map((x) => x.trim()).filter(Boolean).slice(0, max) : [];

/**
 * A stop has to be earned by the state of the run, not asserted by the model.
 * Returns the refusal reason, or null when stopping is allowed.
 */
export function stopRefusal(run: Run, alive: Candidate[]): string | null {
  // The resolving round is the next one, so a run of MIN_ROUNDS rounds may stop after MIN_ROUNDS - 1.
  if (run.generation + 1 < MIN_ROUNDS)
    return `A run resolves after at least ${MIN_ROUNDS} rounds of real pressure.`;
  if (!alive.length) return null; // Nothing left to test; resolving reports that honestly.
  const blocked = alive.every((c) =>
    c.constraintChecks?.some((x) => x.verdict === 'violated' || x.verdict === 'unknown'),
  );
  // "Nothing changed" means no surviving candidate altered its mechanism in the last round.
  const changed = alive.some((c) => c.changes?.length);
  if (!blocked && changed)
    return 'Mechanisms are still changing under pressure, so the run continues.';
  return null;
}

/**
 * Clamps a proposed plan against the run. Never throws: an unusable proposal becomes a
 * conservative plan (shrink by one, no dimension changes, keep going).
 */
export function resolvePlan(run: Run, alive: Candidate[], proposed: ProposedPlan | null | undefined): Plan {
  const generation = run.generation + 1;
  const p = proposed ?? {};
  const previousTarget = alive.length || 2;
  const requestedTarget = Number(p.target);
  // A round may hold its size or shrink it, never grow the population back.
  const target = Math.max(
    2,
    Math.min(previousTarget, Number.isInteger(requestedTarget) ? requestedTarget : previousTarget - 1),
  );

  const retire = strList(p.retireDimensions, 4).filter((d) => run.dimensions.includes(d));
  const add = strList(p.addDimensions, 2).filter((d) => !run.dimensions.includes(d));
  // Dimensions may be revised mid-run, but never below the floor, and never on the first
  // round (there is nothing to learn from yet) or the resolving round (it would rescore
  // survivors against a yardstick their ancestors were never measured by).
  const revisable = run.generation >= 2;
  const kept = revisable ? run.dimensions.filter((d) => !retire.includes(d)) : run.dimensions;
  const revised = revisable ? [...kept, ...add].slice(0, MAX_DIMENSIONS) : run.dimensions;
  // Comparisons across generations only mean anything against a stable yardstick, so a
  // revision that would drop below the floor is discarded whole.
  const dimensions = revised.length >= MIN_DIMENSIONS ? revised : run.dimensions;

  const stopRequested = p.stopRequested === true;
  const refusal = stopRefusal(run, alive);
  const forced = run.generation + 1 >= run.maxRounds;
  const stopGranted = forced || (stopRequested && !refusal);
  return {
    generation,
    focus: str(p.focus, 200) || 'Test the weakest assumption in the surviving population.',
    rationale: str(p.rationale, 600) || 'No rationale supplied; the application chose a default focus.',
    shock: p.shock === true,
    target,
    addDimensions: dimensions.filter((d) => !run.dimensions.includes(d)),
    retireDimensions: run.dimensions.filter((d) => !dimensions.includes(d)),
    stopRequested,
    stopReason: str(p.stopReason, 600),
    stopGranted,
    stopRefusal:
      forced && !stopRequested
        ? `The run reached its ${run.maxRounds}-round ceiling and must resolve.`
        : (stopRequested && refusal) || undefined,
  };
}

/** The dimensions a planned round evaluates against, after the plan's revisions. */
export function plannedDimensions(run: Run, plan: Plan) {
  return [...run.dimensions.filter((d) => !plan.retireDimensions.includes(d)), ...plan.addDimensions].slice(
    0,
    MAX_DIMENSIONS,
  );
}
