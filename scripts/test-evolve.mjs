import assert from 'node:assert/strict';
import { loadEvolve } from './evolve-modules.mjs';
const e = await loadEvolve();
const tests = [];
function test(name, fn) {
  tests.push([name, fn]);
}
const base = (name, extra = {}) => ({
  id: name,
  name,
  thesis: name,
  mechanism: name + ' mechanism',
  assumptions: [name + ' independent belief'],
  advantages: ['advantage'],
  vulnerabilities: ['risk'],
  dependencies: ['people'],
  traits: ['useful trait'],
  parents: [],
  role: 'mainstream',
  scores: { Feasibility: 80, Novelty: 80, Constraints: 80 },
  reasoning: 'An untested hypothesis',
  generation: 1,
  status: 'born',
  preserved: false,
  similarity: 0,
  selection: 0,
  uncertainty: 'low',
  constraintChecks: [],
  fatalFlaws: [],
  ...extra,
});
const conclusion = {
  why: 'May work in a small group',
  ancestors: 'Required unnecessary behavior',
  inherited: 'A useful trait',
  assumptions: 'People will pay',
  killer: 'Nobody pays',
  experiment: 'Ask 10 people to pay $5 within a week. Reject if fewer than 3 pay.',
  comparison: 'No clear advantage yet',
  improved: false,
};
function asOutput(c) {
  return {
    name: c.name,
    thesis: c.thesis,
    mechanism: c.mechanism,
    assumptions: c.assumptions,
    advantages: c.advantages,
    vulnerabilities: c.vulnerabilities,
    dependencies: c.dependencies,
    traits: c.traits,
    parents: c.parents,
    role: c.role,
    uncertainty: c.uncertainty ?? 'low',
    fatalFlaws: c.fatalFlaws ?? [],
    constraintChecks: c.constraintChecks ?? [],
    changes: c.changes ?? [],
    evaluations: Object.entries(c.scores).map(([dimension, score]) => ({
      dimension,
      score,
      reason: 'Hypothesis only',
    })),
    reasoning: c.reasoning,
    status: c.status === 'die' ? 'weaken' : c.status,
    outcome: c.outcome ?? null,
  };
}
const usage = { calls: 1, input: 100, output: 200, cost: 0.011 };
const packet = (candidates) => ({
  value: {
    candidates: candidates.map(asOutput),
    event: { type: 'challenge', title: 'Apply pressure', detail: 'A specific test' },
  },
  usage,
});
test('all five demos retain baseline, ancestry, diversity and eliminated-trait salvage', () => {
  for (let i = 0; i < 5; i++) {
    let r = e.blankRun(e.presets[i].problem, e.presets[i].constraints, '', 'demo', i);
    let baseline;
    for (let g = 0; g < 6; g++) {
      r = e.demoStep(r);
      if (!g) baseline = r.baseline;
      assert.equal(r.baseline, baseline);
      const prior = new Set(
        r.history
          .slice(0, -1)
          .flat()
          .map((c) => c.id),
      );
      assert(r.population.every((c) => c.parents.every((id) => prior.has(id))));
      if (g < 3)
        for (const role of ['contrarian', 'reframe'])
          assert(r.population.some((c) => c.role === role && c.status !== 'die'));
    }
    assert.equal(r.population.filter((c) => c.status !== 'die').length, 1);
    assert.equal(r.population.find((c) => c.status !== 'die').name, e.presets[i].survivor);
    const dead = new Set(
      r.history
        .flat()
        .filter((c) => c.status === 'die')
        .map((c) => c.id),
    );
    assert(r.history.flat().some((c) => c.parents.some((id) => dead.has(id))));
  }
});
test('explicit constraint failure overrides high scores and preservation', () => {
  const pop = [
    base('bad', {
      preserved: true,
      scores: { Feasibility: 100, Novelty: 100, Constraints: 100 },
      constraintChecks: [{ constraint: 'No ads', verdict: 'violated', reason: 'Requires advertising' }],
    }),
    base('good'),
  ];
  const out = e.selectPopulation(pop, 6, 1, true);
  assert.equal(out[0].status, 'die');
  assert.notEqual(out[1].status, 'die');
});
test('none and unresolved forks are genuine final states', () => {
  let out = e.selectPopulation(
    [base('a', { fatalFlaws: ['Impossible'] }), base('b', { fatalFlaws: ['Impossible'] })],
    6,
    1,
    true,
  );
  assert.equal(e.resolveDecision(out).kind, 'none');
  out = e.selectPopulation([base('a'), base('b')], 6, 1, true);
  assert.equal(e.resolveDecision(out).kind, 'fork');
  // A clear lead resolves to one answer even when the leader is uncertain.
  out = e.selectPopulation(
    [
      base('a', { scores: { Feasibility: 90 }, uncertainty: 'high' }),
      base('b', { scores: { Feasibility: 70 } }),
    ],
    6,
    1,
    true,
  );
  assert.equal(e.resolveDecision(out).kind, 'single');
  // A narrow lead behind an unresolved constraint stays a fork.
  out = e.selectPopulation(
    [
      base('a', {
        scores: { Feasibility: 84 },
        constraintChecks: [{ constraint: 'c', verdict: 'unknown', reason: 'untested' }],
      }),
      base('b', { scores: { Feasibility: 78 } }),
    ],
    6,
    1,
    true,
  );
  assert.equal(e.resolveDecision(out).kind, 'fork');
  out = e.selectPopulation(
    [base('a', { scores: { Feasibility: 90 } }), base('b', { scores: { Feasibility: 40 } })],
    6,
    1,
    true,
  );
  assert.equal(e.resolveDecision(out).kind, 'single');
});
test('uncertain independent direction gets another early experiment', () => {
  const pop = [
    base('main', { scores: { Feasibility: 95 } }),
    base('other', { scores: { Feasibility: 90 } }),
    base('uncertain', {
      uncertainty: 'high',
      assumptions: ['Unrelated unknown demand mechanism'],
      scores: { Feasibility: 20 },
    }),
  ];
  const out = e.selectPopulation(pop, 2, 2, true);
  assert.notEqual(out.find((c) => c.id === 'uncertain').status, 'die');
});
test('fake mutations and fabricated ancestry are rejected', () => {
  const parent = base('parent');
  let r = e.blankRun('problem', [], '', 'live', 0);
  r.history = [[parent]];
  r.population = [parent];
  r.generation = 1;
  assert.throws(() => e.validateDescent(r, [base('child', { parents: ['missing'] })]), /unknown ancestor/);
  assert.throws(
    () =>
      e.validateDescent(r, [
        base('renamed', {
          parents: ['parent'],
          mechanism: parent.mechanism,
          status: 'mutate',
          changes: [
            {
              parentId: 'parent',
              weakness: 'risk',
              before: parent.mechanism,
              after: parent.mechanism,
              tradeoff: 'tradeoff',
              test: 'test',
            },
          ],
        }),
      ]),
    /unchanged mechanism/,
  );
  assert.throws(
    () => e.validateDescent(r, [base('child', { parents: ['parent'], status: 'mutate' })]),
    /weakness/,
  );
  e.validateDescent(r, [
    base('child', {
      parents: ['parent'],
      status: 'mutate',
      changes: [
        {
          parentId: 'parent',
          weakness: 'risk',
          before: parent.mechanism,
          after: 'child mechanism',
          tradeoff: 'tradeoff',
          test: 'test',
        },
      ],
    }),
  ]);
});
test('baseline and billed usage survive invalid-generation retry', async () => {
  const initial = e.blankRun('problem', [], '', 'live', 0);
  let recovery;
  const calls = [];
  const reason = async (prompt) => {
    calls.push(prompt);
    if (calls.length === 1) return { value: { answer: 'Original answer' }, usage };
    return { value: { bad: true }, usage };
  };
  await assert.rejects(
    e.executeRun(initial, 'evolve', reason, (r) => {
      recovery = structuredClone(r);
    }),
  );
  assert.equal(recovery.baseline, 'Original answer');
  assert.equal(recovery.usage.calls, 2);
  assert.equal(initial.baseline, '');
  const seeds = Array.from({ length: 8 }, (_, i) =>
    base('seed' + i, { role: i === 6 ? 'contrarian' : i === 7 ? 'reframe' : 'mainstream' }),
  );
  let retryCalls = 0;
  const next = await e.executeRun(recovery, 'evolve', async () => {
    retryCalls++;
    return packet(seeds);
  });
  assert.equal(retryCalls, 1);
  assert.equal(next.baseline, 'Original answer');
  assert.equal(next.generation, 1);
  assert.equal(next.usage.calls, 3);
});
test('strong direct comparison gets final constraints but no lineage or first instinct', async () => {
  let r = e.blankRun('problem', ['initial'], 'success', 'live', 0);
  r.constraints.push('new constraint');
  r.generation = 6;
  r.finalGeneration = 6;
  r.history = Array.from({ length: 6 }, () => []);
  const c = base('survivor', { outcome: conclusion });
  r.population = [c];
  r.decision = { kind: 'single', candidateIds: [c.id], explanation: 'provisional', nextTest: 'test' };
  r.evolutionUsage = { calls: 6, input: 600, output: 6000, cost: 0.306 };
  r.usage = r.evolutionUsage;
  let received;
  let result = await e.executeRun(r, 'compare', async (prompt, input, schema, options) => {
    received = { prompt, input: JSON.parse(input), options };
    return {
      value: {
        mechanism: 'direct mechanism',
        assumptions: ['assumption'],
        risks: ['risk'],
        experiment: 'test',
      },
      usage,
    };
  });
  assert.deepEqual(received.input.constraints, r.constraints);
  assert.equal(received.input.history, undefined);
  assert.equal(received.input.firstInstinct, undefined);
  assert.equal(received.options.maxOutput, 6000);
  assert.equal(result.comparison.scopeChanged, true);
  assert.equal(result.comparison.revealed, false);
  assert.equal(e.comparableSpend(result).comparable, false);
  let reviewInput;
  result = await e.executeRun(result, 'review', async (prompt, input) => {
    reviewInput = JSON.parse(input);
    return {
      value: {
        choice: 'tie',
        reason: 'No meaningful difference',
        constraintFindings: 'unknown',
        failureFindings: 'both fail',
        experimentFindings: 'test needed',
        limitations: 'same model',
      },
      usage,
    };
  });
  assert.equal(reviewInput.evolvedLabel, undefined);
  assert.equal(reviewInput.history, undefined);
  assert.equal(result.comparison.review.choice, 'tie');
  assert.equal(result.comparison.reviewUsage.calls, 1);
});
test('fork comparison uses the top-ranked branch and none cannot compare', async () => {
  const u = { calls: 1, input: 10, output: 10, cost: 0.001 };
  const mk = (kind) => {
    const r = e.blankRun('problem', ['c'], 'success', 'live', 0);
    r.generation = 6;
    r.finalGeneration = 6;
    r.history = Array.from({ length: 6 }, () => []);
    const low = base('low', { outcome: conclusion, selection: 40 }),
      high = base('high', { outcome: { ...conclusion, experiment: 'high test' }, selection: 70 });
    r.population = [low, high];
    r.decision = {
      kind,
      candidateIds: kind === 'none' ? [] : [low.id, high.id],
      explanation: 'x',
      nextTest: 't',
    };
    return r;
  };
  const reason = async () => ({
    value: { mechanism: 'direct', assumptions: ['a'], risks: ['r'], experiment: 't' },
    usage: u,
  });
  const r = await e.executeRun(mk('fork'), 'compare', reason);
  assert.equal(r.comparison.comparedId, 'high');
  assert.equal(r.comparison.fromFork, true);
  assert.equal(r.comparison.answers[r.comparison.evolvedLabel].experiment, 'high test');
  await assert.rejects(() => e.executeRun(mk('none'), 'compare', reason), /nothing to compare/);
});
test('the view keeps only blocks this run can render', () => {
  const pop = [
    base('alpha', { changes: [{ parentId: 'x', weakness: 'w', before: 'b', after: 'a', tradeoff: 't', test: 'e' }] }),
    base('beta', { outcome: conclusion }),
  ];
  const dims = ['Feasibility', 'Novelty', 'Constraints'];
  const view = e.sanitizeView(
    {
      intent: 'Compare the two mechanisms',
      blocks: [
        { type: 'prose', text: 'Both survived the constraint pass.' },
        { type: 'compareTable', candidateIds: ['alpha', 'beta', 'ghost'], rows: ['mechanism', 'assumptions'] },
        { type: 'scoreBars', candidateIds: ['alpha'], dimensions: ['Feasibility', 'Invented dimension'] },
        { type: 'changeList', candidateIds: ['beta'] },
        { type: 'experimentCard', candidateId: 'alpha' },
        { type: 'experimentCard', candidateId: 'beta' },
        { type: 'candidateGrid', candidateIds: ['ghost'] },
      ],
    },
    pop,
    dims,
  );
  const types = view.blocks.map((b) => b.type);
  assert.deepEqual(types, ['prose', 'compareTable', 'scoreBars', 'experimentCard']);
  assert.deepEqual(view.blocks[1].candidateIds, ['alpha', 'beta'], 'unknown ids are dropped');
  assert.deepEqual(view.blocks[2].dimensions, ['Feasibility'], 'invented dimensions are dropped');
  assert.equal(view.blocks[3].candidateId, 'beta', 'only a candidate with an experiment renders one');
  // Anything the registry does not define, and any view the reader cannot inspect, is refused.
  assert.equal(e.sanitizeView({ intent: 'x', blocks: [{ type: 'rawHtml', text: '<script>x</script>' }] }, pop, dims), null);
  assert.equal(e.sanitizeView({ intent: 'x', blocks: [{ type: 'prose', text: 'words only' }] }, pop, dims), null);
  assert.equal(e.sanitizeView({ intent: 'x', blocks: [] }, pop, dims), null);
  const fallback = e.defaultView(pop, dims);
  assert.ok(fallback.blocks.some((b) => b.type === 'candidateGrid'));
});
test('a model view survives id assignment, and a bad one falls back', () => {
  const run = e.blankRun('problem', ['c'], 'success', 'demo', 0);
  run.dimensions = ['Feasibility', 'Novelty', 'Constraints'];
  const pop = [base('alpha'), base('beta')];
  // The model names candidates; the application assigns the ids after it replies.
  const next = e.appendGeneration(run, pop, [], null, {
    intent: 'Compare the two mechanisms',
    blocks: [{ type: 'compareTable', candidateIds: ['Alpha', 'beta'], rows: ['mechanism'] }],
  });
  const view = next.views[0];
  const ids = next.population.map((c) => c.id);
  assert.equal(view.blocks[0].type, 'compareTable');
  assert.deepEqual(view.blocks[0].candidateIds.slice().sort(), ids.slice().sort(), 'names resolved to real ids');
  assert.ok(ids.every((id) => id && !['alpha', 'beta'].includes(id)), 'ids are assigned, not model-supplied');
  const fallback = e.appendGeneration(run, [base('alpha'), base('beta')], [], null, {
    intent: 'nope',
    blocks: [{ type: 'candidateGrid', candidateIds: ['a candidate that does not exist'] }],
  });
  assert.ok(fallback.views[0].intent.startsWith('Default view'));
});
test('a planned round cannot grow, restock dimensions, or stop early', () => {
  const run = e.blankRun('problem', ['c'], 'success', 'live', 0);
  run.dimensions = ['Feasibility', 'Novelty', 'Constraints'];
  run.generation = 2;
  const changed = [
    base('a', { changes: [{ parentId: 'p', weakness: 'w', before: 'b', after: 'a', tradeoff: 't', test: 'e' }] }),
    base('b'),
    base('c'),
  ];
  // The model wants a bigger population, a stop it has not earned, and a gutted rubric.
  const greedy = e.resolvePlan(run, changed, {
    target: 12,
    stopRequested: true,
    stopReason: 'This is clearly the answer',
    retireDimensions: ['Feasibility', 'Novelty'],
    addDimensions: ['Vibes'],
  });
  assert.equal(greedy.target, 3, 'cannot exceed the surviving population');
  assert.equal(greedy.stopGranted, false, 'a stop is refused while mechanisms still change');
  assert.match(greedy.stopRefusal, /still changing/);
  assert.deepEqual(greedy.retireDimensions, [], 'a revision below the floor is discarded whole');
  // Same request once nothing is changing any more: the stop is earned.
  const settled = [base('a'), base('b')];
  const done = e.resolvePlan(run, settled, { target: 2, stopRequested: true, stopReason: 'No mechanism moved' });
  assert.equal(done.stopGranted, true);
  // Too early to resolve, whatever the state.
  const young = { ...run, generation: 1 };
  assert.equal(e.resolvePlan(young, settled, { stopRequested: true }).stopGranted, false);
  // The ceiling forces a resolution even when the model wants to keep going.
  const late = { ...run, generation: run.maxRounds - 1 };
  const forced = e.resolvePlan(late, changed, { stopRequested: false });
  assert.equal(forced.stopGranted, true);
  assert.match(forced.stopRefusal, /ceiling/);
  // A missing plan degrades to a conservative one rather than throwing.
  const fallback = e.resolvePlan(run, changed, null);
  assert.equal(fallback.target, 2);
  assert.equal(fallback.stopGranted, false);
  assert.ok(fallback.focus.length > 0);
});
test('a dynamic run follows the plan, refuses an early stop, and resolves once', async () => {
  const usage = { calls: 1, input: 10, output: 10, cost: 0.001 };
  const dims = ['Feasibility', 'Novelty', 'Constraints'];
  const mk = (name, extra = {}) =>
    asOutput(
      base(name, {
        scores: Object.fromEntries(dims.map((d) => [d, 70])),
        constraintChecks: [{ constraint: 'c', verdict: 'met', reason: 'within budget' }],
        ...extra,
      }),
    );
  let round = 0;
  const seen = [];
  const reason = async (prompt, input) => {
    const state = JSON.parse(input);
    round++;
    seen.push({ round, prompt, active: state.active?.length ?? 0 });
    if (prompt.startsWith('Answer the user')) {
      round--;
      return { value: { answer: 'direct answer' }, usage };
    }
    const resolving = prompt.includes('This is the resolving round');
    const parents = state.active?.map((c) => c.id) ?? [];
    const outcome = {
      why: 'w', ancestors: 'a', inherited: 'i', assumptions: 'u', killer: 'k',
      experiment: 'Ask 10 people; stop below 3.', comparison: 'c', improved: false,
    };
    const make = (n, i) => ({
      ...mk(n),
      parents: parents.length ? [parents[Math.min(i, parents.length - 1)]] : [],
      status: parents.length ? 'mutate' : 'born',
      mechanism: n + ' mechanism r' + round,
      changes: parents.length
        ? [{
            parentId: parents[Math.min(i, parents.length - 1)],
            weakness: 'w',
            before: state.active[Math.min(i, parents.length - 1)].mechanism,
            after: n + ' mechanism r' + round,
            tradeoff: 't',
            test: 'e',
          }]
        : [],
      outcome: resolving ? outcome : null,
    });
    const names = resolving
      ? ['Final A', 'Final B']
      : round === 1
        ? ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight']
        : ['Alpha r' + round, 'Beta r' + round, 'Gamma r' + round];
    const candidates = names.map((n, i) => {
      const c = make(n, i);
      if (round === 1) c.role = i === 6 ? 'contrarian' : i === 7 ? 'reframe' : 'mainstream';
      return c;
    });
    return {
      value: {
        candidates,
        event: { type: 'generation', title: 'round ' + round, detail: 'd' },
        view: { intent: 'grid', blocks: [{ type: 'candidateGrid', candidateIds: names }] },
        // The model asks to stop immediately, every round, and to grow the population.
        plan: {
          focus: 'Focus for round ' + (round + 1),
          rationale: 'because',
          shock: round === 2,
          target: 99,
          addDimensions: [],
          retireDimensions: [],
          stopRequested: true,
          stopReason: 'I am confident already',
        },
      },
      usage,
    };
  };
  let run = e.blankRun('problem', ['c'], 'success', 'live', -1);
  for (let i = 0; i < 12 && !run.finalGeneration; i++) run = await e.executeRun(run, 'evolve', reason);
  assert.ok(run.finalGeneration, 'the run resolves');
  assert.ok(run.finalGeneration >= 3, 'no run resolves before the minimum rounds');
  assert.ok(run.finalGeneration <= run.maxRounds, 'the ceiling holds');
  assert.ok(run.plans.length >= 2);
  assert.ok(
    run.plans.slice(0, -1).every((p) => p.stopRefusal),
    'every early stop request was refused with a reason',
  );
  assert.ok(run.plans.every((p) => p.target <= 8), 'the population never grows past the first round');
  assert.ok(seen.some((x) => x.prompt.includes('Focus for round')), 'the accepted focus reaches the next prompt');
  assert.ok(seen.some((x) => x.prompt.includes('environmental shock')), 'a planned shock reaches the prompt');
  // Running again after resolution changes nothing and costs nothing.
  const after = await e.executeRun(run, 'evolve', async () => {
    throw new Error('should not call the model after the run resolves');
  });
  assert.equal(after.generation, run.generation);
});
test('a confident judge overrules the writer; an unsure one does not', async () => {
  const run = { ...e.blankRun('problem', ['No ads'], 'success', 'live', -1), baseline: 'first instinct' };
  const checks = [{ constraint: 'No ads', verdict: 'met', reason: 'writer' }];
  const seeds = Array.from({ length: 8 }, (_, i) =>
    base('seed' + i, { role: i === 6 ? 'contrarian' : i === 7 ? 'reframe' : 'mainstream', constraintChecks: checks }),
  );
  const judged = [];
  const judge = async (state, questions) => {
    judged.push(state.candidate.name);
    const name = state.candidate.name;
    const answers = {
      c0: { choice: name === 'seed0' || name === 'seed1' ? 'violated' : 'met', confidence: name === 'seed1' ? 0.4 : 0.9 },
    };
    state.dimensions.forEach((_, i) => (answers['d' + i] = { score: name === 'seed2' ? 0 : 4, confidence: 0.9 }));
    assert.equal(Object.keys(questions).length, 1 + state.dimensions.length);
    return { answers, usage: { calls: 1, input: 10, output: 1, cost: 0.0001 } };
  };
  const next = await e.executeRun(run, 'evolve', async () => packet(seeds), undefined, judge);
  const byName = Object.fromEntries(next.history[0].map((c) => [c.name, c]));
  assert.equal(judged.length, 8, 'every candidate is judged');
  assert.equal(byName.seed0.constraintChecks[0].verdict, 'violated', 'confident judge overrules');
  assert.equal(byName.seed0.status, 'die', 'a judged violation still eliminates');
  assert.equal(byName.seed1.constraintChecks[0].verdict, 'met', 'unsure judge leaves the writer call');
  assert.equal(byName.seed2.scores.Feasibility, 0);
  assert.equal(byName.seed3.scores.Feasibility, 100);
  assert.match(byName.seed0.reasoning, /Jev says violated/);
  assert.equal(next.usage.calls, 1 + 8, 'judge calls are counted');
});
let failed = 0;
for (const [name, fn] of tests) {
  try {
    await fn();
    console.log('PASS ' + name);
  } catch (error) {
    failed++;
    console.error('FAIL ' + name + '\n' + error.stack);
  }
}
if (failed) process.exitCode = 1;
else console.log(`${tests.length} checks passed. These are software checks, not live model evidence.`);
