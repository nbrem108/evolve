import { Candidate, Run, Conclusion, appendGeneration, dimensions } from './engine';
export const presets = [
  {
    label: 'The anti-social network',
    icon: '◎',
    problem: 'Design a social network for people who hate social media.',
    constraints: [
      'Viable as a startup',
      'No advertising',
      'Useful below 1,000 users',
      'A small team can build it',
    ],
    names: [
      'Private Micro Networks',
      'Ambient Social',
      'Temporary Communities',
      'Intent-Based Rooms',
      'Personal Broadcasting',
      'Offline-First Social',
      'The Anti-Network',
      'No New Network',
    ],
    mechanisms: [
      'Invite-only groups with no public feed',
      'Passively share presence with close friends',
      'Groups expire when a shared goal is complete',
      'Match people around one specific intention',
      'Publish personal updates on a paid channel',
      'Use online coordination to meet offline',
      'A paid social network that limits daily use',
      'Turn existing group chats into useful coordination',
    ],
    assumptions: [
      'Friends will accept another app',
      'People will consent to passive tracking',
      'People gather around finite goals',
      'People can state a concrete need',
      'Creators bring an audience',
      'People want local in-person meetings',
      'Users pay to spend less time online',
      'People already coordinate in group chats',
    ],
    risks: [
      'Cold starts inside every group',
      'Privacy cost exceeds ambient value',
      'Too little continuity to build trust',
      'Empty rooms before a critical mass',
      'Recreates follower pressure',
      'Scheduling friction and host burnout',
      'Payment before value is proven',
      'Incumbents can copy the feature',
    ],
    traits: [
      'Trusted small circles',
      'Low-effort presence',
      'Purpose-based expiration',
      'Intent matching',
      'Portable identity',
      'Offline outcomes',
      'Built-in stopping point',
      'Works inside existing habits',
    ],
    survivor: 'Common Ground',
    desc: 'Temporary, purpose-driven micro-networks that disappear when their purpose is complete.',
    shock: 'Only 20% of invited users join.',
    shockDetail: 'Network density collapses. Can an idea deliver value to just two people?',
    experiment:
      'Manually coordinate 10 small shared goals through existing group chats for two weeks. Ask each group to pay $5 to start a second circle. Stop if fewer than 3 groups pay or fewer than half complete their goal.',
    baseline:
      'Build a private, ad-free social network with small friend groups, a chronological feed, strong privacy controls and a subscription model.',
    comparison:
      'A private feed became a finite coordination service. Profiles and posting disappeared; a completed shared goal became the unit of value. This is a different hypothesis, not proof of a better business.',
    killer: 'People may not pay for coordination they already do in a free group chat.',
  },
  {
    label: 'Air travel, rethought',
    icon: '↗',
    problem: 'Create a business that makes air travel less miserable.',
    constraints: ['No airline partnerships needed', 'Can launch in one airport', 'Affordable for travelers'],
    names: [
      'Gate Concierge',
      'Quiet Pods',
      'Baggage Relay',
      'Delay Marketplace',
      'Family Fast Lane',
      'Connection Copilot',
      'Embrace the Layover',
      'Prevent the Trip',
    ],
    mechanisms: [
      'Human assistance at the gate',
      'Rent private rest spaces',
      'Move luggage between airport and hotel',
      'Sell nearby services when flights are delayed',
      'Help families navigate terminals',
      'Proactively prepare backup connections',
      'Turn long layovers into short city experiences',
      'Replace low-value business travel with local alternatives',
    ],
    assumptions: [
      'Travelers pay for help under stress',
      'Airports will lease space',
      'Travelers trust baggage handlers',
      'Delay time can be predicted',
      'Families need extra logistical support',
      'Itinerary data is accessible',
      'Travelers will leave the airport',
      'Companies can avoid some business trips',
    ],
    risks: [
      'Labor-heavy unit economics',
      'Slow permits and high rent',
      'Insurance and custody costs',
      'Uncertain departure timing',
      'Demand is uneven across flights',
      'Airlines own rebooking rights',
      'Security queues erase the time benefit',
      'Does not improve necessary travel',
    ],
    traits: [
      'On-demand human help',
      'Guaranteed quiet',
      'Hands-free logistics',
      'Delay-triggered service',
      'Family coordination',
      'Backup plans',
      'Time reclamation',
      'Challenge unnecessary trips',
    ],
    survivor: 'Ground Control',
    desc: 'A disruption concierge that prepares realistic fallback plans before a delay becomes a missed connection.',
    shock: 'The airline removes real-time API access.',
    shockDetail:
      'Direct airline integrations fail. Test which services work with traveler-supplied information.',
    experiment:
      'Recruit 15 travelers with tight connections. Manually monitor their flights using public information and text fallback plans. Charge $12 upfront; abandon if fewer than 5 pay or plans cannot be delivered before decisions are needed.',
    baseline:
      'Build an AI travel assistant that predicts delays, manages bookings, and recommends airport lounges and activities.',
    comparison:
      'A broad assistant narrowed to time-critical disruption help that works without airline partnerships. Its benefit and willingness to pay still require a paid pilot.',
    killer: 'Travelers may expect their airline to solve disruptions for free.',
  },
  {
    label: 'Dating with an exit',
    icon: '♡',
    problem: 'Design a dating app that gets better when users leave.',
    constraints: ['Revenue aligned with relationships', 'No endless swiping', 'Works in one city'],
    names: [
      'One Introduction',
      'Success-Fee Matchmaking',
      'Alumni Matchmakers',
      'Date Cooperatives',
      'Relationship School',
      'Offline Dinner Clubs',
      'No Photos First',
      'Fix the Exit Metric',
    ],
    mechanisms: [
      'One curated match per week',
      'Charge after a successful relationship',
      'Departing couples introduce trusted friends',
      'Members curate a local pool together',
      'Teach communication before matching',
      'Small recurring hosted dinners',
      'Match on voice and values',
      'Measure healthy relationships instead of app departures',
    ],
    assumptions: [
      'Users tolerate fewer choices',
      'Couples report success honestly',
      'Happy couples will refer friends',
      'Members will do unpaid curation',
      'Users want relationship education',
      'People attend organized dinners',
      'Users postpone visual attraction',
      'Relationship quality can be checked consensually',
    ],
    risks: [
      'Bad matches feel expensive',
      'Success is hard to verify',
      'Referrals can be socially narrow',
      'Bias and unpaid labor',
      'Education is not the urgent need',
      'Host costs constrain growth',
      'Photos become a deferred veto',
      'Measurement may invade privacy',
    ],
    traits: [
      'Limited choice',
      'Aligned payment',
      'Trusted referrals',
      'Local density',
      'Communication tools',
      'Real-world meetings',
      'Lower appearance pressure',
      'Voluntary outcome check-ins',
    ],
    survivor: 'Good Company',
    desc: 'A local introduction club where happily departed members replenish the network through trusted, opt-in referrals.',
    shock: 'Successful couples refuse to share relationship data.',
    shockDetail: 'Outcome tracking disappears. Revenue and improvement must work without surveillance.',
    experiment:
      'Invite 20 singles through 5 couples to two hosted dinners. Charge $20 per person. After a month, ask only whether they want another invitation or to refer a friend. Stop if fewer than 6 request either.',
    baseline:
      'Build a dating app with AI compatibility matching and a success fee when users find a long-term partner.',
    comparison:
      'Unverifiable success fees became upfront local events. Departures improve referral quality without requiring couples to prove intimacy or disclose their status.',
    killer: 'Trusted referrals could reproduce narrow social circles and exclude newcomers.',
  },
  {
    label: 'Waste less, do less',
    icon: '◌',
    problem: 'Reduce household food waste without requiring people to change their habits.',
    constraints: ['No manual inventory', 'No new appliance', 'Useful in a single household'],
    names: [
      'Smart Expiration Labels',
      'Receipt-Based Inventory',
      'Camera Fridge',
      'Auto-Portioned Groceries',
      'Neighborhood Food Swap',
      'Adaptive Meal Plans',
      'Embrace Frozen Food',
      'Fix What Enters',
    ],
    mechanisms: [
      'Labels flag what should be eaten next',
      'Infer inventory from receipts',
      'Use photos to detect remaining food',
      'Reduce quantities at checkout',
      'Offer extra groceries to neighbors',
      'Suggest meals from available ingredients',
      'Default purchases toward frozen alternatives',
      'Adjust repeat grocery orders before excess arrives',
    ],
    assumptions: [
      'People attach labels consistently',
      'Digital receipts are available',
      'People take fridge photos',
      'Grocery carts can be modified',
      'Neighbors trust exchanged food',
      'People follow meal suggestions',
      'Frozen substitutes fit common meals',
      'Households repeat much of their shopping',
    ],
    risks: [
      'Requires a new habit',
      'Consumption is not recorded',
      'Hidden items make recognition unreliable',
      'Retailer integration friction',
      'Pickup creates extra effort',
      'Planning is itself behavior change',
      'Does not fit every ingredient',
      'Incorrect reductions cause shortages',
    ],
    traits: [
      'Use-it-first signal',
      'Automatic purchase history',
      'Visual verification',
      'Quantity defaults',
      'Local redistribution',
      'Ingredient substitution',
      'Longer shelf life',
      'Pre-purchase intervention',
    ],
    survivor: 'Adaptive Pantry',
    desc: 'A quiet grocery-order companion that reduces repeat overbuying before food ever enters the fridge.',
    shock: 'Households ignore every notification.',
    shockDetail: 'Reminders lose all value. Only mechanisms embedded in existing shopping behavior remain.',
    experiment:
      'With permission, review four weeks of receipts from 8 households. Suggest one smaller quantity directly before their next routine order. Track discarded food and stockouts for two weeks. Stop if waste does not decrease or more than 2 households run out.',
    baseline:
      'Create an AI fridge inventory app that tracks expiration dates, sends reminders, and recommends recipes to use leftovers.',
    comparison:
      'An inventory-and-reminder app became a purchasing intervention. It removes the requirement to log consumption, but introduces the risk of buying too little.',
    killer: 'Receipts do not reveal actual consumption, so reducing purchases may create stockouts.',
  },
  {
    label: 'News without outrage',
    icon: '≋',
    problem: 'Create a news product that doesn’t reward outrage.',
    constraints: ['Financially sustainable', 'No engagement-based ranking', 'Small editorial team'],
    names: [
      'Slow News Brief',
      'Subscriber Newsroom',
      'Prediction Ledger',
      'Local Action Desk',
      'Context Graph',
      'Reader Jury',
      'Pay for Corrections',
      'Stop Publishing More',
    ],
    mechanisms: [
      'One finite weekly briefing',
      'Reader-funded reporting',
      'Track claims against later outcomes',
      'Connect local reporting to civic action',
      'Map sources and disagreements',
      'Readers evaluate reporting quality',
      'Reward visible corrections',
      'Update existing stories instead of producing more',
    ],
    assumptions: [
      'Readers tolerate slower updates',
      'Readers pay for trusted journalism',
      'Claims have testable outcomes',
      'Readers want actionable local issues',
      'People invest time in context',
      'Volunteer juries stay representative',
      'Corrections can be audited',
      'Readers return to living stories',
    ],
    risks: [
      'News feels stale',
      'Subscription churn pressures headlines',
      'Some important claims cannot be resolved',
      'Local markets may be too small',
      'Information overload',
      'Brigading and unpaid labor',
      'Creates incentives to make initial mistakes',
      'Updates are harder to distribute',
    ],
    traits: [
      'Finite reading',
      'Reader funding',
      'Accountability over time',
      'Local usefulness',
      'Source transparency',
      'Community scrutiny',
      'Visible uncertainty',
      'Living stories',
    ],
    survivor: 'The Record',
    desc: 'A finite, subscriber-funded news brief that keeps a public ledger of what changed, what was wrong, and what remains unknown.',
    shock: 'An outrage-driven competitor grows ten times faster.',
    shockDetail: 'Attention becomes expensive. Test whether a small paying audience can sustain the product.',
    experiment:
      'Publish a paid, weekly brief about one local issue for 4 weeks, with a public correction ledger. Invite 100 residents to pay $5. Stop if fewer than 10 subscribe or fewer than half renew.',
    baseline:
      'Create a balanced news aggregator that uses AI to remove sensationalism and summarize multiple perspectives.',
    comparison:
      'Neutral-sounding summaries became an accountable editorial record with finite output. Sustainability depends on reader payments, not on being more engaging than outrage.',
    killer: 'A calm presentation does not guarantee accuracy, and a small audience may not fund reporting.',
  },
];
/**
 * Authored constraint findings. Rotating the verdicts keeps the demo honest about what
 * a real run looks like: most constraints met, some genuinely untested, the occasional
 * violation that eliminates an idea however well it scores.
 */
function demoChecks(p: (typeof presets)[number], i: number, allowViolation = false) {
  return p.constraints.map((constraint, j) => {
    // A violation eliminates a candidate outright, which would change the authored arc,
    // so the demo only shows one once the early branches have had their protected rounds.
    const verdict = allowViolation && j === 0 ? 'violated' : (i + j) % 5 === 0 ? 'unknown' : 'met';
    return {
      constraint,
      verdict: verdict as 'met' | 'violated' | 'unknown',
      reason:
        verdict === 'met'
          ? 'The mechanism satisfies this within the stated limits.'
          : verdict === 'unknown'
            ? 'Nothing in this hypothesis settles it yet; it needs a real test.'
            : 'The mechanism cannot meet this without changing what it is.',
    };
  });
}
function specimen(p: (typeof presets)[number], i: number): Candidate {
  return {
    id: '',
    name: p.names[i],
    thesis: p.mechanisms[i] + '.',
    mechanism: p.mechanisms[i],
    assumptions: [p.assumptions[i]],
    advantages: [p.traits[i]],
    vulnerabilities: [p.risks[i]],
    dependencies: [i === 5 ? 'Reliable local operators' : 'Access to willing early participants'],
    traits: [p.traits[i]],
    parents: [],
    role: i === 6 ? 'contrarian' : i === 7 ? 'reframe' : 'mainstream',
    scores: Object.fromEntries(dimensions.map((d, j) => [d, 44 + ((i * 17 + j * 11) % 43)])),
    reasoning: p.risks[i] + '. This is a hypothesis to test, not a measured result.',
    generation: 1,
    status: 'born',
    preserved: false,
    similarity: 0,
    selection: 0,
    constraintChecks: demoChecks(p, i),
    uncertainty: i % 3 === 0 ? 'high' : 'low',
  };
}
/**
 * The layout each authored round shows. Live runs get this from the model; the demos
 * author it so a demo round looks like what that round actually did, rather than the
 * same grid six times.
 */
function demoView(g: number, names: string[], shock: string, survivors: string[]) {
  const blocks: Record<string, unknown>[] =
    g === 1
      ? [
          { type: 'heading', eyebrow: 'ROUND 01 / GENERATE', text: 'Eight ways to attack the problem.' },
          { type: 'candidateGrid', candidateIds: names },
          { type: 'scoreBars', candidateIds: names.slice(0, 3), dimensions: [] },
        ]
      : g === 2
        ? [
            { type: 'heading', eyebrow: 'ROUND 02 / CHALLENGE', text: 'Can any of these actually be built?' },
            { type: 'compareTable', candidateIds: names.slice(0, 4), rows: ['mechanism', 'dependencies'] },
            { type: 'constraintMatrix', candidateIds: names },
          ]
        : g === 3
          ? [
              { type: 'heading', eyebrow: 'ROUND 03 / ELIMINATE', text: 'Are we solving the right problem?' },
              { type: 'constraintMatrix', candidateIds: names },
              { type: 'scoreBars', candidateIds: names, dimensions: [] },
            ]
          : g === 4
            ? [
                { type: 'heading', eyebrow: 'ROUND 04 / MUTATE + COMBINE', text: 'Dead ideas leave useful parts.' },
                { type: 'changeList', candidateIds: names },
                { type: 'lineageTree', candidateIds: names },
              ]
            : g === 5
              ? [
                  { type: 'shockBanner', title: shock, detail: 'Every surviving mechanism meets the same shock.', brokenIds: [] },
                  { type: 'candidateGrid', candidateIds: names },
                  { type: 'callout', tone: 'risk', text: 'A shock that changes nothing is not a shock. Watch which mechanisms depend on the condition that just disappeared.' },
                ]
              : [
                  { type: 'heading', eyebrow: 'ROUND 06 / RESOLVE', text: 'What survived, and how to prove it wrong.' },
                  { type: 'compareTable', candidateIds: names, rows: ['mechanism', 'vulnerabilities'] },
                  ...survivors.map((n) => ({ type: 'experimentCard', candidateId: n })),
                ];
  return {
    intent:
      g === 1
        ? 'Show the starting spread and how differently the first three score.'
        : g === 2
          ? 'This round turned on buildability, so compare mechanisms and what each depends on.'
          : g === 3
            ? 'Constraints decided this round, so lead with the constraint findings.'
            : g === 4
              ? 'This round was about inheritance, so show the changes and where traits came from.'
              : g === 5
                ? 'One shock hit every candidate; show it once, then who is left.'
                : 'Close on the surviving mechanisms and their falsification tests.',
    blocks,
  };
}
export function demoStep(run: Run): Run {
  const p = presets[run.preset];
  const g = run.generation + 1;
  if (g === 1)
    return {
      ...appendGeneration(
        run,
        p.names.map((_, i) => specimen(p, i)),
        [
          {
            generation: g,
            type: 'birth',
            title: 'Eight different starting points.',
            detail: 'One contrarian and one reframed branch are protected during early selection.',
            candidateIds: [],
          },
        ],
        null,
        demoView(1, p.names, p.shock, []),
      ),
      baseline: p.baseline,
    };
  const prev = run.population.filter((c) => c.status !== 'die');
  const count = g === 2 ? 8 : g === 3 ? 6 : g === 4 ? 5 : g === 5 ? 3 : 2;
  const pool = Array.from({ length: count }, (_, i) => {
    const a = prev[i % prev.length];
    const b = prev[(i + 1) % prev.length];
    const donor =
      run.history.flat().find((c) => c.preserved && c.status === 'die') ??
      run.history.flat().find((c) => c.status === 'die');
    const merged = g >= 4 && i === 0;
    const reframe = g === 3 && i === 1;
    const steer = run.steering.at(-1);
    let c: Candidate = {
      ...a,
      // Exactly one authored elimination, on the weakest branch, after the early rounds:
      // a constraint violation ends a candidate however well it scores.
      constraintChecks: demoChecks(p, i + g, g === 4 && i === count - 1 && a.role === 'mainstream'),
      id: '',
      parents: merged ? [a.id, b.id] : [a.id],
      name:
        g === 6 && i === 0
          ? p.survivor
          : merged
            ? (g === 5 ? 'Resilient ' : 'Adaptive ') + a.name
            : reframe
              ? p.names[7]
              : a.name,
      thesis: g === 6 && i === 0 ? p.desc : a.thesis,
      traits: merged ? [...new Set([...a.traits, ...b.traits, p.traits[7]])] : a.traits,
      status: merged ? 'merge' : g >= 3 && i < 2 ? 'mutate' : i === count - 1 ? 'weaken' : 'survive',
      role: reframe ? 'reframe' : a.role,
      scores: Object.fromEntries(
        dimensions.map((d) => [
          d,
          Math.min(
            91,
            Math.max(25, (a.scores[d] ?? 60) + (i === 0 ? 9 : i > 2 ? -14 : 2) - (g === 5 && i > 0 ? 14 : 0)),
          ),
        ]),
      ),
      reasoning:
        g === 5
          ? `${p.shock} ${i === 0 ? 'A small independent unit still creates value.' : 'This approach still depends on broad participation.'}`
          : merged
            ? `Combines ${a.traits.join(', ')} with ${b.traits.join(', ')}. The mechanism outlives its original implementation.`
            : reframe
              ? 'Are we solving the correct problem? Move the intervention into an existing behavior.'
              : `Tested against ${g === 2 ? 'real-world feasibility and human behavior' : 'economic viability and contradictions'}. ${a.vulnerabilities[0]}`,
      generation: g,
      preserved: a.preserved,
    };
    if (merged) {
      const frame = run.history[0].find((c) => c.traits.includes(p.traits[7]));
      if (frame) c.parents = [...new Set([...c.parents, frame.id])];
      c.name = p.survivor + (g === 4 ? ' / prototype' : ' / adapted');
      c.mechanism = p.desc;
      c.thesis = p.desc;
    }
    if (g === 5 && i === 0) {
      c.mechanism = [
        'Use one existing group chat, start with two people, and close the circle after their shared task. Charge for the next facilitated task.',
        'Build fallback plans from traveler-forwarded itineraries and public flight status; manually verify options without airline APIs.',
        'Charge for opt-in local dinners and accept voluntary referrals without collecting relationship status.',
        'Propose a smaller quantity for one repeated overpurchase inside the routine grocery cart; require checkout confirmation instead of reminders.',
        'Sell one finite weekly update on a local issue to a bounded subscriber group; keep a public correction ledger without engagement ranking.',
      ][run.preset];
      c.status = 'mutate';
    }
    if (merged && donor) {
      c.parents = [...new Set([...c.parents, donor.id])];
      c.traits = [...new Set([...c.traits, ...donor.traits])];
      c.reasoning += ` Salvaged ${donor.traits.join(', ')} from eliminated ancestor ${donor.name}.`;
    }
    if (steer && i === 0) {
      c = {
        ...c,
        assumptions: [...c.assumptions.filter((x) => !x.startsWith('Steering:')), `Steering: ${steer}`],
        reasoning:
          c.reasoning +
          ' Demo steering is recorded as an additional test requirement; it is not model-evaluated.',
        scores: { ...c.scores, Constraints: Math.min(c.scores.Constraints, 55) },
      };
    }
    return c;
  });
  if (g === 6) {
    const sources = run.history[0].filter(
      (c) => c.traits.includes(p.traits[2]) || c.traits.includes(p.traits[7]),
    );
    pool[0] = {
      ...pool[0],
      name: p.survivor,
      parents: [...new Set([...pool[0].parents, ...sources.map((c) => c.id)])],
      mechanism: prev[0].mechanism,
      vulnerabilities: [p.killer],
      traits: [...new Set([...pool[0].traits, p.traits[2], p.traits[7]])],
      scores: Object.fromEntries(
        dimensions.map((d) => [d, d === 'Constraints' && run.steering.length ? 55 : 85]),
      ),
    };
  }
  const event = {
    generation: g,
    type: g === 5 ? 'shock' : g === 4 ? 'merge' : g === 3 ? 'reframe' : g === 6 ? 'converge' : 'challenge',
    title:
      g === 5
        ? p.shock
        : g === 4
          ? 'Weak ideas leave useful DNA.'
          : g === 3
            ? 'Are we solving the right problem?'
            : g === 6
              ? 'One hypothesis remains.'
              : 'Reality meets the population.',
    detail:
      g === 5
        ? p.shockDetail
        : g === 4
          ? 'Traits cross between branches. Follow the connecting lines to see both ancestors.'
          : g === 3
            ? 'A reframed branch moves beyond the original product category.'
            : g === 6
              ? 'Survival is a reason to run an experiment, not a reason to be certain.'
              : 'Feasibility, human behavior, and shared assumptions enter selection.',
    candidateIds: [],
  };
  for (const c of pool) {
    const parents = run.history.flat().filter((p) => c.parents.includes(p.id));
    const changed = parents.filter((p) => p.mechanism !== c.mechanism);
    if ((c.status === 'mutate' || c.status === 'merge') && parents.some((p) => p.mechanism === c.mechanism))
      c.status = 'survive';
    c.changes =
      c.status === 'mutate' || c.status === 'merge'
        ? changed
            .slice(0, 2)
            .map((parent) => ({
              parentId: parent.id,
              weakness: g === 5 ? p.shock + ' ' + p.shockDetail : parent.vulnerabilities[0],
              before: parent.mechanism,
              after: c.mechanism,
              tradeoff: p.killer,
              test: p.experiment,
            }))
        : [];
  }
  const finalOutcome: Conclusion | null =
    g === 6
      ? {
          why: 'It creates value in a small, independent unit and removes a repeated behavior that its ancestors required.',
          ancestors: p.risks.slice(0, 3).join('. ') + '.',
          inherited: pool[0].traits.join(' · '),
          assumptions: p.assumptions[7] + '. A reachable group will pay for the outcome.',
          killer: p.killer,
          experiment: p.experiment,
          comparison: p.comparison,
          improved: false,
        }
      : null;
  if (finalOutcome) pool[0] = { ...pool[0], outcome: finalOutcome };
  return appendGeneration(
    run,
    pool,
    [event],
    finalOutcome,
    demoView(
      g,
      pool.map((c) => c.name),
      p.shock,
      g === 6 ? pool.slice(0, 1).map((c) => c.name) : [],
    ),
  );
}
