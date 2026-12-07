'use client';
import { useState, useEffect, useRef } from 'react';
import {
  ArrowUpRight,
  ArrowRight,
  Plus,
  X,
  Play,
  Pause,
  SkipForward,
  GitBranch,
  GitMerge,
  FlaskConical,
  SlidersHorizontal,
  ArrowLeft,
  Check,
  Shield,
  Zap,
  Activity,
  LoaderCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Run, Candidate, blankRun, roundLabels, uid } from '@/lib/evolve/engine';
import { Outcome, Evidence } from '@/components/evolve/results';
import { ViewBlocks } from '@/components/evolve/blocks';
import { presets, demoStep } from '@/lib/evolve/demo';
function Mark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}
const pad = (n: number) => String(n).padStart(2, '0');
const statusLabels: Record<string, string> = {
  born: 'BORN',
  survive: 'SURVIVED',
  die: 'ELIMINATED',
  weaken: 'WEAKENED',
  mutate: 'MUTATED',
  merge: 'CROSSBRED',
};
function MiniLineage() {
  return (
    <div className="mini-lineage" aria-hidden="true">
      <svg viewBox="0 0 700 116">
        <g fill="none" stroke="#41473b" strokeWidth="1">
          <path d="M30 23H150Q175 23 175 58H285M30 58H285M30 93H150Q175 93 175 58M285 58H365Q390 58 390 24H482M285 58H365Q390 58 390 93H482M482 24H535Q560 24 560 58H660M482 93H535Q560 93 560 58" />
        </g>
        <path
          d="M30 58H365Q390 58 390 93H535Q560 93 560 58H660"
          fill="none"
          stroke="#c4f76b"
          strokeWidth="1.5"
          className="flowline"
        />
        {[
          [30, 23],
          [30, 58],
          [30, 93],
          [285, 58],
          [482, 24],
          [482, 93],
          [660, 58],
        ].map(([x, y], i) => (
          <g key={i}>
            <circle
              cx={x}
              cy={y}
              r={i === 6 ? 9 : 5}
              fill={i === 1 || i === 5 || i === 6 ? '#c4f76b' : '#191c17'}
              stroke={i === 1 || i === 5 || i === 6 ? '#c4f76b' : '#626a59'}
            />
            {i === 6 && <circle cx={x} cy={y} r="16" fill="none" stroke="#c4f76b" opacity=".25" />}
          </g>
        ))}
      </svg>
      <div className="mini-labels">
        <span>MANY POSSIBILITIES</span>
        <span>PRESSURE. ADAPTATION. PROGRESS.</span>
        <span>A STRONGER NEXT STEP</span>
      </div>
    </div>
  );
}
function Lineage({ run, inspect, focus }: { run: Run; inspect: (c: Candidate) => void; focus: number }) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo({
      left: Math.max(0, (focus - 1) * 211 - 150),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }, [focus]);
  const positions = new Map<string, { x: number; y: number }>();
  run.history.forEach((gen, g) =>
    gen.forEach((c, i) =>
      positions.set(c.id, {
        x: 32 + g * 211,
        y: 90 + i * Math.min(96, 680 / Math.max(1, gen.length - 1)) + (8 - gen.length) * 24,
      }),
    ),
  );
  const current = run.history[focus - 1] ?? run.population;
  return (
    <>
      <div className="tree-scroll" ref={scroller}>
        <div className="tree-canvas" style={{ width: 1320, height: 850 }}>
          <svg className="connections" viewBox="0 0 1320 850" aria-hidden="true">
            {run.history.flat().flatMap((c) =>
              c.parents.map((id, i) => {
                const a = positions.get(id),
                  b = positions.get(c.id);
                if (!a || !b) return null;
                const dead = c.status === 'die';
                return (
                  <path
                    key={c.id + id + i}
                    d={`M${a.x + 179} ${a.y + 35} C${a.x + 202} ${a.y + 35},${b.x - 25} ${b.y + 35},${b.x} ${b.y + 35}`}
                    fill="none"
                    stroke={
                      dead
                        ? '#49423e'
                        : c.status === 'merge'
                          ? '#b5a0e6'
                          : c.status === 'mutate'
                            ? '#dfb46e'
                            : '#849a66'
                    }
                    opacity={dead ? 0.5 : 0.8}
                    strokeWidth={c.status === 'merge' ? 2 : 1.2}
                    strokeDasharray={dead ? '3 5' : undefined}
                    className="line-born"
                  />
                );
              }),
            )}
          </svg>
          {Array.from({ length: 6 }, (_, g) => (
            <div
              className={'column-label ' + (g === focus - 1 ? 'active' : '')}
              key={g}
              style={{ left: 32 + g * 211 }}
            >
              <span>GENERATION {pad(g + 1)}</span>
              <small>{roundLabels(run)[g]}</small>
              <div className="column-guide" />
            </div>
          ))}
          {run.history.flat().map((c, i) => {
            const p = positions.get(c.id)!;
            return (
              <button
                key={c.id}
                className={`specimen ${c.status} ${c.generation === run.finalGeneration && c.status !== 'die' ? 'final-node' : ''}`}
                style={{ left: p.x, top: p.y, animationDelay: `${(i % 8) * 65}ms` }}
                onClick={() => inspect(c)}
              >
                <span className="specimen-top">
                  <span>
                    {c.role === 'reframe' ? '↗' : c.role === 'contrarian' ? '↯' : '◈'}{' '}
                    {pad(run.history[c.generation - 1].indexOf(c) + 1)} / {pad(c.generation)}
                  </span>
                  <span className="state-symbol">
                    {c.preserved
                      ? '⚑'
                      : c.status === 'die'
                        ? '×'
                        : c.status === 'merge'
                          ? '⋈'
                          : c.status === 'mutate'
                            ? '◇'
                            : '•'}
                  </span>
                </span>
                <strong>{c.name}</strong>
                <span className="specimen-bottom">
                  <span>
                    {c.generation === run.finalGeneration && c.status !== 'die'
                      ? run.decision?.kind === 'fork'
                        ? 'UNRESOLVED'
                        : 'PROVISIONAL'
                      : statusLabels[c.status]}
                  </span>
                  <ArrowUpRight size={12} />
                </span>
              </button>
            );
          })}
          {!run.finalGeneration && (
            <div className="future-label" style={{ left: 32 + run.generation * 211, top: 400 }}>
              <span className="future-cross">+</span>
              <span>
                THE NEXT ADAPTATION
                <br />
                IS STILL UNKNOWN.
              </span>
            </div>
          )}
        </div>
      </div>
      <div className="mobile-tree">
        <div className="mobile-generation">
          GENERATION {pad(focus)} <span>{roundLabels(run)[focus - 1]}</span>
        </div>
        {current.map((c) => (
          <button onClick={() => inspect(c)} key={c.id} className={`mobile-specimen ${c.status}`}>
            <div>
              <small>
                {statusLabels[c.status]} · {c.role}
              </small>
              <strong>{c.name}</strong>
              <p>{c.mechanism}</p>
              {c.parents.length > 0 && (
                <span className="mobile-parents">
                  ↳{' '}
                  {c.parents
                    .map((id) => run.history.flat().find((p) => p.id === id)?.name)
                    .filter(Boolean)
                    .join(' + ')}
                </span>
              )}
            </div>
            <ArrowUpRight size={20} />
          </button>
        ))}
      </div>
    </>
  );
}
export default function Page() {
  const [problem, setProblem] = useState('');
  const [preset, setPreset] = useState(0);
  const [constraints, setConstraints] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [newConstraint, setNewConstraint] = useState('');
  const [success, setSuccess] = useState('');
  const [available, setAvailable] = useState(false);
  const [perVisitor, setPerVisitor] = useState(9);
  const [run, setRun] = useState<Run | null>(null);
  const [running, setRunning] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Candidate | null>(null);
  const [info, setInfo] = useState(false);
  const [steer, setSteer] = useState('');
  const [steeringOpen, setSteeringOpen] = useState(false);
  const [tab, setTab] = useState('round');
  const [focus, setFocus] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [shock, setShock] = useState(false);
  const [combine, setCombine] = useState<string | null>(null);
  const [notice, setNotice] = useState('');
  const lock = useRef(false);
  const session = useRef(0);
  useEffect(() => {
    fetch('/api/evolve')
      .then((r) => r.json())
      .then((d) => {
        const { available: connected, perVisitor } = d as { available: boolean; perVisitor?: number };
        setAvailable(connected);
        if (perVisitor) setPerVisitor(perVisitor);
      })
      .catch(() => {});
  }, []);
  function pick(i: number) {
    setPreset(i);
    setError('');
    start(true, i);
  }
  async function advance(state: Run) {
    if (lock.current || state.finalGeneration) return;
    const token = session.current;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      let next: Run;
      if (state.mode === 'demo') next = demoStep(state);
      else {
        const res = await fetch('/api/evolve', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ run: state }),
        });
        const d = (await res.json()) as Run & { error?: string; run?: Run };
        if (!res.ok) {
          if (d.run && token === session.current) setRun(d.run);
          throw new Error(d.error ?? 'Unable to continue.');
        }
        next = d;
      }
      if (token !== session.current) return;
      setRun(next);
      setFocus(next.generation);
      if (next.generation === 5) {
        setShock(true);
        window.setTimeout(() => setShock(false), 4500);
      }
      if (next.finalGeneration) {
        setRunning(false);
        window.setTimeout(() => {
          if (session.current === token) setTab('survivor');
        }, 2600);
      }
    } catch (e) {
      if (token === session.current) {
        setError(e instanceof Error ? e.message : 'Unable to continue.');
        setRunning(false);
      }
    } finally {
      lock.current = false;
      if (token === session.current) setBusy(false);
    }
  }
  useEffect(() => {
    if (!run || !running || busy || run.finalGeneration) return;
    const t = setTimeout(() => advance(run), run.mode === 'demo' ? 6500 / speed : 1200);
    return () => clearTimeout(t);
  }, [run, running, busy, speed]);
  function start(demo = false, example = preset) {
    const chosen = demo ? 'demo' : 'live';
    const text = demo ? presets[example].problem : problem.trim();
    if (!text) {
      setError('Describe the decision or problem you want to work through.');
      return;
    }
    if (chosen === 'demo' && text !== presets[example].problem) {
      setError('Custom problems need live Astra. Choose an example to explore the interactive demo.');
      return;
    }
    if (chosen === 'live' && !available) {
      setError('Live Astra needs a server-side OpenAI API key. The interactive demos are ready to explore.');
      return;
    }
    session.current++;
    const next = blankRun(
      text,
      demo ? presets[example].constraints : constraints,
      demo ? '' : success,
      chosen,
      example,
    );
    setRun(next);
    setRunning(true);
    setTab('round');
    setFocus(1);
    setNotice('');
    advance(next);
  }
  function inspect(c: Candidate) {
    setSelected(c);
    setRunning(false);
  }
  function intervene(text: string) {
    if (!run || busy || run.finalGeneration || !text.trim()) return;
    setRun({
      ...run,
      steering: [...run.steering, text.trim()],
      constraints: [...new Set([...run.constraints, text.trim()])],
      events: [
        ...run.events,
        {
          generation: run.generation,
          type: 'steering',
          title: text.trim(),
          detail:
            run.mode === 'demo'
              ? 'Recorded for the next demo generation. Free-form semantic reasoning requires live Astra.'
              : 'This constraint will be included in the next population-wide Astra evaluation.',
          candidateIds: [],
        },
      ],
    });
    setSteer('');
    setSteeringOpen(false);
    setNotice(
      run.mode === 'demo'
        ? 'Steering recorded. Demo scores remain illustrative.'
        : 'New constraint enters the next generation.',
    );
    setRunning(true);
  }
  function preserve(c: Candidate) {
    if (!run) return;
    setRun({
      ...run,
      population: run.population.map((p) => (p.id === c.id ? { ...p, preserved: true } : p)),
      history: run.history.map((g) => g.map((p) => (p.id === c.id ? { ...p, preserved: true } : p))),
      steering: [...run.steering, `Preserve the mechanism from ${c.name} (${c.id}): ${c.mechanism}`],
      events: [
        ...run.events,
        {
          generation: run.generation,
          type: 'inheritance',
          title: `Preserve: ${c.traits[0]}`,
          detail: `The mechanism from ${c.name} is now a selection preference, not immunity from failure.`,
          candidateIds: [c.id],
        },
      ],
    });
    setSelected({ ...c, preserved: true });
    setNotice('Mechanism marked for preservation.');
  }
  function combineCandidate(c: Candidate) {
    if (!run || busy || run.finalGeneration) return;
    if (!combine) {
      setCombine(c.id);
      setSelected(null);
      setNotice('Select a second specimen to combine.');
      return;
    }
    if (combine === c.id) return;
    const a = run.history.flat().find((p) => p.id === combine)!;
    if (run.mode === 'demo') {
      const child: Candidate = {
        ...c,
        id: uid(),
        name: a.name.split(' ')[0] + ' × ' + c.name.split(' ')[0],
        mechanism: a.mechanism + ' + ' + c.mechanism,
        parents: [a.id, c.id],
        traits: [...new Set([...a.traits, ...c.traits])],
        assumptions: [...new Set([...a.assumptions, ...c.assumptions])],
        vulnerabilities: [...new Set([...a.vulnerabilities, ...c.vulnerabilities])],
        generation: run.generation,
        status: 'merge',
        preserved: true,
        reasoning:
          'User-requested crossbreeding. Both mechanisms and their vulnerabilities were retained. Compatibility has not been model-evaluated.',
      };
      const history = [...run.history];
      history[history.length - 1] = [...history.at(-1)!, child];
      setRun({
        ...run,
        population: [...run.population, child],
        history,
        events: [
          ...run.events,
          {
            generation: run.generation,
            type: 'merge',
            title: `${a.name} × ${c.name}`,
            detail: child.reasoning,
            candidateIds: [a.id, c.id],
          },
        ],
      });
    } else
      intervene(
        `Combine ${a.name} (${a.id}) and ${c.name} (${c.id}); retain useful traits and test compatibility.`,
      );
    setCombine(null);
    setSelected(null);
    setNotice('Crossbreeding recorded. Both ancestors remain visible.');
  }
  async function compare(action: 'compare' | 'review') {
    if (!run || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/evolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ run, action }),
      });
      const d = (await res.json()) as Run & { error?: string; run?: Run };
      if (!res.ok) {
        if (d.run) setRun(d.run);
        throw new Error(d.error ?? 'Unable to complete comparison.');
      }
      setRun(d);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Comparison failed.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function reset() {
    if (busy) return;
    session.current++;
    setRunning(false);
    setRun(null);
    setSelected(null);
    setError('');
    setShock(false);
    setCombine(null);
  }
  const living = run?.population.filter((c) => c.status !== 'die') ?? [];
  // The generation strip drives which round is on screen, so the view follows focus.
  const view = run?.views?.[(focus || run.generation) - 1] ?? null;
  const latest = run?.events.at(-1);
  const inspected =
    selected && run ? (run.history.flat().find((c) => c.id === selected.id) ?? selected) : null;
  return (
    <main className={run ? 'app experiment' : 'app'}>
      <header className="header">
        <button className="brand" onClick={() => (run ? setInfo(true) : undefined)} aria-label="About EVOLVE">
          <Mark />
          EVOLVE<span className="beta">EXPERIMENTAL</span>
        </button>
        <div className="header-right">
          {run ? (
            <>
              <span className="run-id">EXPERIMENT / {run.id.slice(0, 6).toUpperCase()}</span>
              <Button variant="ghost" className="subtle" disabled={busy} onClick={reset}>
                <Plus />
                New experiment
              </Button>
            </>
          ) : (
            <>
              <span className="header-manifesto">Better answers are grown.</span>
              <Button variant="ghost" onClick={() => setInfo(true)} className="subtle">
                The method <ArrowUpRight />
              </Button>
            </>
          )}
        </div>
      </header>
      {!run ? (
        <>
          <section className="opening">
            <div className="eyebrow">
              <span className="small-cross">+</span> FOR DECISIONS WORTH THINKING THROUGH
            </div>
            <h1>
              One difficult decision.
              <br />
              <span>Competing solutions.</span>
            </h1>
            <p className="intro">
              Describe your problem and constraints. EVOLVE develops eight approaches, challenges their
              weaknesses, and refines the strongest into a shortlist—with tradeoffs and a practical next test.
            </p>
            <div className="entry-demo">
              <div>
                <strong>See it work first.</strong>
                <p>Explore a complete example in about a minute. No sign-up or AI usage.</p>
              </div>
              <Button variant="outline" onClick={() => start(true)}>
                Try an example <Play size={16} />
              </Button>
            </div>
            <div className="problem-box">
              <label htmlFor="problem" className="field-caption">
                YOUR DECISION OR PROBLEM
              </label>
              <Textarea
                id="problem"
                value={problem}
                onChange={(e) => {
                  setProblem(e.target.value);
                  setError('');
                }}
                placeholder="How can we attract our first 25 paying customers with $500 and two weeks?"
                maxLength={4000}
                className="problem-input"
              />
              <div className="input-footer">
                <span>Include who this is for and what makes it difficult.</span>
                <span>{problem.length} / 4,000</span>
              </div>
            </div>
            <div className="constraints">
              <span className="constraint-label">
                CONSTRAINTS <span>optional</span>
              </span>
              <div className="constraint-options">
                {constraints.map((c, i) => (
                  <button
                    key={c + i}
                    className="constraint"
                    onClick={() => setConstraints(constraints.filter((_, j) => j !== i))}
                  >
                    {c}
                    <X size={12} />
                  </button>
                ))}
                {adding ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (newConstraint.trim())
                        setConstraints([...new Set([...constraints, newConstraint.trim()])]);
                      setNewConstraint('');
                      setAdding(false);
                    }}
                    className="constraint-add"
                  >
                    <Input
                      aria-label="New constraint"
                      autoFocus
                      value={newConstraint}
                      maxLength={160}
                      onChange={(e) => setNewConstraint(e.target.value)}
                      placeholder="Add a boundary…"
                    />
                    <Button size="icon" type="submit" aria-label="Save constraint">
                      <Check />
                    </Button>
                  </form>
                ) : (
                  <button
                    className="add-boundary"
                    aria-label="Add constraint"
                    onClick={() => setAdding(true)}
                  >
                    <Plus size={17} />
                  </button>
                )}
              </div>
            </div>
            <label className="success-field">
              What would success look like? <span>optional</span>
              <Input
                value={success}
                onChange={(e) => setSuccess(e.target.value)}
                maxLength={500}
                placeholder="For example: 25 paid customers in two weeks"
              />
            </label>
            <div className="launch-row">
              <div className="run-mode">
                <FlaskConical size={17} />
                <span>
                  Free live trial
                  <small>
                    {available
                      ? 'AI-generated · allow several minutes'
                      : 'Live trials unavailable · examples still work'}
                  </small>
                </span>
              </div>
              <Button className="evolve-button" disabled={!available} onClick={() => start()}>
                Solve my problem <ArrowRight size={21} />
              </Button>
            </div>
            <p className="trial-note">
              Up to {perVisitor} AI calls per network each day, from a small shared launch pool that can run
              out. A full run usually uses 7 calls. When it does, the authored examples still work. No API key
              needed. Keep this tab open; runs are not saved to an account.
            </p>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <div className="how-it-works">
              <div>
                <span>01 / EXPLORE</span>
                <h2>Eight ways forward</h2>
                <p>Start with distinct approaches, including a challenge to your original assumptions.</p>
              </div>
              <div>
                <span>02 / CHALLENGE</span>
                <h2>See what holds up</h2>
                <p>Inspect weaknesses, add a constraint, and watch useful ideas change or combine.</p>
              </div>
              <div>
                <span>03 / DECIDE</span>
                <h2>Leave with a next test</h2>
                <p>
                  Review the strongest options, their tradeoffs, and what would prove them wrong. A winner is
                  not guaranteed.
                </p>
              </div>
            </div>
          </section>
          <section className="examples">
            <div className="examples-head">
              <span className="eyebrow">EXPLORE AN EXAMPLE</span>
              <span>
                Choose an example <ArrowDownIcon />
              </span>
            </div>
            <div className="example-list">
              {presets.map((p, i) => (
                <button
                  key={p.label}
                  className={'example ' + (problem === p.problem ? 'chosen' : '')}
                  onClick={() => pick(i)}
                >
                  <span className="example-icon">{p.icon}</span>
                  <span>{p.label}</span>
                  <ArrowUpRight size={16} />
                </button>
              ))}
            </div>
          </section>
          <MiniLineage />
          <footer className="opening-footer">
            <span>GENERATE → CHALLENGE → MUTATE → EVOLVE</span>
            <span>Built to find the cracks. Not manufacture confidence.</span>
          </footer>
        </>
      ) : (
        <>
          <section className="run-header">
            <button className="back" disabled={busy} onClick={reset} aria-label="Back to new experiment">
              <ArrowLeft size={18} />
            </button>
            <div>
              <div className="eyebrow">
                {run.mode === 'demo'
                  ? 'INTERACTIVE DEMO · AUTHORED SCENARIO'
                  : 'LIVE EXPERIMENT · GPT-6 ASTRA'}
              </div>
              <h1>{run.problem}</h1>
            </div>
            <div className="run-progress">
              <span>
                {pad(run.generation)}
                <small> / 06</small>
              </span>
              <p>GENERATIONS</p>
            </div>
          </section>
          <div className="generation-strip">
            {roundLabels(run).map((p, i) => (
              <button
                key={p}
                disabled={i >= run.generation}
                onClick={() => {
                  setFocus(i + 1);
                  setTab('lineage');
                  setRunning(false);
                }}
                className={(i < run.generation ? 'reached ' : '') + (focus === i + 1 ? 'focused' : '')}
              >
                <span>{pad(i + 1)}</span>
                {p}
                {i < run.generation - 1 && <Check size={12} />}
              </button>
            ))}
          </div>
          <Tabs value={tab} onValueChange={setTab} className="experiment-tabs">
            <div className="canvas-toolbar">
              <TabsList variant="line">
                <TabsTrigger value="round" disabled={run.generation < 1}>
                  This round
                </TabsTrigger>
                <TabsTrigger value="lineage">
                  <GitBranch />
                  Lineage
                </TabsTrigger>
                <TabsTrigger value="journal">
                  <Activity />
                  Field notes <span className="count">{run.events.length}</span>
                </TabsTrigger>
                <TabsTrigger value="survivor" disabled={!run.finalGeneration}>
                  Outcome <ArrowUpRight />
                </TabsTrigger>
                <TabsTrigger value="evidence">Evidence</TabsTrigger>
              </TabsList>
              <div className="legend">
                <span>
                  <i className="lime" />
                  Survived
                </span>
                <span>
                  <i className="amber" />
                  Mutated
                </span>
                <span>
                  <i className="lavender" />
                  Crossbred
                </span>
                <span>
                  <i className="dead-dot" />
                  Eliminated
                </span>
              </div>
            </div>
            <TabsContent value="round" className="round-content">
              {view ? (
                <ViewBlocks view={view} run={run} inspect={inspect} />
              ) : (
                <div className="seeding">
                  <p>The first generation is still forming.</p>
                </div>
              )}
            </TabsContent>
            <TabsContent value="lineage" className={'map-content ' + (shock ? 'environmental' : '')}>
              {run.generation === 0 ? (
                <div className="seeding">
                  <LoaderCircle className="spin" size={32} />
                  <h2>Developing competing approaches.</h2>
                  <p>
                    {run.mode === 'live'
                      ? 'Preserving the first instinct, then generating independent approaches.'
                      : 'Preparing eight different starting points.'}
                  </p>
                </div>
              ) : (
                <Lineage run={run} inspect={inspect} focus={focus} />
              )}
              <div className="map-note">
                <span>+ SELECT AN APPROACH TO SEE ITS REASONING</span>
                <span>
                  {living.length} ALIVE · {run.history.flat().filter((c) => c.status === 'die').length}{' '}
                  ELIMINATED
                </span>
              </div>
            </TabsContent>
            <TabsContent value="journal">
              <div className="journal">
                <div className="journal-intro">
                  <div className="eyebrow">THE EXPERIMENT, OBSERVED</div>
                  <h2>Every change has a reason.</h2>
                  <p>
                    The decisions, environmental pressures, and inherited mechanisms that shaped this run.
                  </p>
                </div>
                {run.events.map((e, i) => (
                  <article key={i} className={'journal-event ' + e.type}>
                    <span className="journal-gen">
                      {pad(e.generation)}
                      <small>{e.type}</small>
                    </span>
                    <div>
                      <h3>{e.title}</h3>
                      <p>{e.detail}</p>
                    </div>
                  </article>
                ))}
              </div>
            </TabsContent>
            <TabsContent value="survivor">
              <Outcome
                run={run}
                inspect={inspect}
                onEvidence={() => setTab('evidence')}
                onLineage={() => {
                  setTab('lineage');
                  setFocus(6);
                }}
              />
            </TabsContent>
            <TabsContent value="evidence">
              <Evidence run={run} busy={busy} available={available} onAction={compare} onUpdate={setRun} />
            </TabsContent>
          </Tabs>
          {shock && (
            <div className="shock-banner" role="status">
              <Zap size={24} />
              <div>
                <span>ENVIRONMENTAL SHOCK</span>
                <strong>{run.events.find((e) => e.type === 'shock')?.title}</strong>
              </div>
              <button onClick={() => setShock(false)} aria-label="Dismiss shock">
                <X size={18} />
              </button>
            </div>
          )}
          <div className="control-dock">
            <div className="control-status">
              <span className={'live-dot ' + (!running ? 'paused' : '')} />
              <div>
                <strong>
                  {busy
                    ? 'Astra is reasoning…'
                    : run.finalGeneration
                      ? 'Evolution complete'
                      : running
                        ? 'Evolution in progress'
                        : 'Evolution paused'}
                </strong>
                <small>
                  {busy
                    ? 'This can take a few minutes per round. Keep this tab open.'
                    : (latest?.title ?? 'Preparing the initial population')}
                </small>
              </div>
            </div>
            <div className="play-controls">
              <Button
                variant="ghost"
                size="icon"
                aria-label={running ? 'Pause evolution' : 'Resume evolution'}
                disabled={!!run.finalGeneration || busy}
                onClick={() => setRunning(!running)}
              >
                {running ? <Pause /> : <Play />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Next generation"
                disabled={!!run.finalGeneration || busy}
                onClick={() => {
                  setRunning(false);
                  advance(run);
                }}
              >
                <SkipForward />
              </Button>
              {run.mode === 'demo' && (
                <button
                  className="speed"
                  aria-label="Change playback speed"
                  onClick={() => setSpeed(speed === 1 ? 2 : 1)}
                >
                  {speed}×
                </button>
              )}
            </div>
            <Button
              className="steer-button"
              variant="outline"
              disabled={!!run.finalGeneration || busy}
              onClick={() => {
                setSteeringOpen(true);
                setRunning(false);
              }}
            >
              <SlidersHorizontal />
              Steer evolution
            </Button>
            <div className="usage">
              <span>
                {run.mode === 'demo'
                  ? '0 calls · $0.00'
                  : `${run.usage.calls} calls · ~$${run.usage.cost.toFixed(2)}`}
              </span>
              <small>
                {run.mode === 'demo'
                  ? 'DEMO · NO MODEL USAGE'
                  : `${(run.usage.input + run.usage.output).toLocaleString()} TOKENS`}
              </small>
            </div>
          </div>
          {error && (
            <div className="error run-error" role="alert">
              {error}
              {!run.finalGeneration && (
                <Button variant="outline" disabled={busy} onClick={() => advance(run)}>
                  Retry generation
                </Button>
              )}
              <Button variant="ghost" onClick={() => setError('')}>
                Dismiss
              </Button>
            </div>
          )}
          {notice && (
            <div className="notice" role="status">
              {notice}
              <button
                onClick={() => {
                  setNotice('');
                  setCombine(null);
                }}
                aria-label="Dismiss notice"
              >
                <X size={14} />
              </button>
            </div>
          )}
        </>
      )}
      <Sheet
        open={!!selected}
        onOpenChange={(o) => {
          if (!o) setSelected(null);
        }}
      >
        <SheetContent className="detail-sheet">
          {inspected && run && (
            <>
              <div className="eyebrow">APPROACH / GENERATION {pad(inspected.generation)}</div>
              <SheetTitle className="detail-title">{inspected.name}</SheetTitle>
              <SheetDescription className="detail-desc">{inspected.thesis}</SheetDescription>
              <span className={'status-label ' + inspected.status}>
                {statusLabels[inspected.status]} · {inspected.role.toUpperCase()}
              </span>
              <div className="detail-section">
                <h3>CORE MECHANISM</h3>
                <p>{inspected.mechanism}</p>
              </div>
              <div className="detail-section">
                <h3>WHY IT CHANGED</h3>
                <p className="preserve-lines">{inspected.reasoning}</p>
                <p>{inspected.selectionReason}</p>
              </div>
              {inspected.changes?.map((change, i) => (
                <div className="change-record" key={i}>
                  <div className="eyebrow">MUTATION {i + 1} / UNTESTED HYPOTHESIS</div>
                  <h3>WEAKNESS ADDRESSED</h3>
                  <p>{change.weakness}</p>
                  <h3>BEFORE</h3>
                  <p>{change.before}</p>
                  <h3>AFTER</h3>
                  <p>{change.after}</p>
                  <h3>NEW TRADEOFF</h3>
                  <p>{change.tradeoff}</p>
                  <h3>WHAT WOULD DISPROVE IT</h3>
                  <p>{change.test}</p>
                </div>
              ))}
              {inspected.constraintChecks && (
                <div className="detail-section">
                  <h3>CONSTRAINT CHECKS</h3>
                  {inspected.constraintChecks.map((check) => (
                    <div className={'constraint-finding ' + check.verdict} key={check.constraint}>
                      <strong>
                        {check.verdict.toUpperCase()} — {check.constraint}
                      </strong>
                      <p>{check.reason}</p>
                    </div>
                  ))}
                  <p>Uncertainty: {inspected.uncertainty ?? 'not assessed'}</p>
                  {inspected.fatalFlaws?.map((f) => (
                    <p key={f} className="fatal-flaw">
                      {f}
                    </p>
                  ))}
                </div>
              )}
              {inspected.parents.length > 0 && (
                <div className="detail-section">
                  <h3>LINEAGE</h3>
                  {inspected.parents.map((id) => {
                    const p = run.history.flat().find((c) => c.id === id);
                    return p ? (
                      <button key={id} className="parent-link" onClick={() => setSelected(p)}>
                        <GitBranch size={14} />
                        {p.name}
                        <ArrowUpRight size={14} />
                      </button>
                    ) : null;
                  })}
                </div>
              )}
              <div className="detail-section">
                <h3>USEFUL IDEAS</h3>
                <div className="trait-list">
                  {inspected.traits.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
              </div>
              <div className="detail-section">
                <h3>EVALUATION UNDER CURRENT ASSUMPTIONS</h3>
                <p className="score-disclaimer">
                  {run.mode === 'demo'
                    ? 'Illustrative scores, not model evaluations.'
                    : 'System judgments, not objective measurements.'}
                </p>
                {Object.entries(inspected.scores).map(([d, v]) => (
                  <div key={d} className="score-row">
                    <span>{d}</span>
                    <div>
                      <i style={{ width: v + '%' }} />
                    </div>
                    <span>{Math.round(v)}</span>
                  </div>
                ))}
                <small className="similarity">
                  Shared-assumption similarity: {Math.round(inspected.similarity * 100)}% · Early diversity is
                  protected.
                </small>
              </div>
              {[
                ['ASSUMPTIONS', inspected.assumptions],
                ['ADVANTAGES', inspected.advantages],
                ['VULNERABILITIES', inspected.vulnerabilities],
                ['DEPENDENCIES', inspected.dependencies],
              ].map(([title, items]) => (
                <div className="detail-section" key={title as string}>
                  <h3>{title}</h3>
                  {(items as string[]).map((s, i) => (
                    <p key={i}>— {s}</p>
                  ))}
                </div>
              ))}
              <div className="specimen-actions">
                <Button
                  variant="outline"
                  disabled={busy || !!run.finalGeneration || inspected.preserved}
                  onClick={() => preserve(inspected)}
                >
                  <Shield />
                  {inspected.preserved ? 'Mechanism preserved' : 'Preserve mechanism'}
                </Button>
                <Button
                  variant="outline"
                  disabled={busy || !!run.finalGeneration || combine === inspected.id}
                  onClick={() => combineCandidate(inspected)}
                >
                  <GitMerge />
                  {combine ? 'Combine with selected' : 'Combine approaches…'}
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
      <Sheet open={steeringOpen} onOpenChange={setSteeringOpen}>
        <SheetContent className="detail-sheet steering-sheet">
          <div className="eyebrow">CHANGE THE ENVIRONMENT</div>
          <SheetTitle className="detail-title">Introduce a new pressure.</SheetTitle>
          <SheetDescription>Your lineage stays intact. The next generation must adapt.</SheetDescription>
          <Textarea
            aria-label="Steering instruction"
            className="steering-input"
            placeholder="Privacy matters more than growth…"
            maxLength={500}
            value={steer}
            onChange={(e) => setSteer(e.target.value)}
          />
          <div className="steer-suggestions">
            {[
              'Assume we only have $100,000.',
              'I hate this direction. Reframe the problem.',
              'Privacy matters more than growth.',
            ].map((s) => (
              <button key={s} onClick={() => setSteer(s)}>
                {s}
                <Plus size={14} />
              </button>
            ))}
          </div>
          {run?.mode === 'demo' && (
            <p className="honesty">
              Demo mode records your instruction and carries it into descendants. Live Astra is needed to
              reason about free-form changes.
            </p>
          )}
          <Button className="evolve-button" onClick={() => intervene(steer)} disabled={!steer.trim() || busy}>
            Apply pressure <ArrowRight />
          </Button>
        </SheetContent>
      </Sheet>
      <Sheet open={info} onOpenChange={setInfo}>
        <SheetContent className="detail-sheet">
          <div className="eyebrow">THE EVOLVE METHOD</div>
          <SheetTitle className="detail-title">Good ideas survive bad conditions.</SheetTitle>
          <SheetDescription>
            EVOLVE treats an answer as a population of competing hypotheses.
          </SheetDescription>
          {[
            [
              '01',
              'Generate diversity',
              'Start with independent mechanisms, a contrarian, and a challenge to the question itself.',
            ],
            [
              '02',
              'Apply pressure',
              'Challenge feasibility, behavior, economics, exploitation, and contradictory claims.',
            ],
            [
              '03',
              'Keep the useful DNA',
              'An idea can die while its strongest mechanism lives on through mutation and crossbreeding.',
            ],
            [
              '04',
              'Change the environment',
              'Unexpected shocks and your interventions force ideas to adapt without erasing their history.',
            ],
            [
              '05',
              'Test the survivor',
              'Compare with the unchanged first instinct. Finish with an inexpensive experiment designed to prove the answer wrong.',
            ],
          ].map(([n, t, d]) => (
            <div className="method-step" key={n}>
              <span>{n}</span>
              <div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            </div>
          ))}
          <div className="method-note">
            <FlaskConical />
            <p>
              Five authored demos are ready to explore. Live runs use GPT-6 Astra with one independent
              baseline call and six population-level calls. A strong direct comparison and optional
              method-blind critique each add one call. Final outcomes can retain two approaches or reject
              every candidate. Usage includes reasoning tokens; displayed cost is an estimate.
            </p>
          </div>
        </SheetContent>
      </Sheet>
    </main>
  );
}
function ArrowDownIcon() {
  return <ArrowRight size={13} style={{ transform: 'rotate(90deg)' }} />;
}
