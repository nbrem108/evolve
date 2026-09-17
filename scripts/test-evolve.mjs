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
