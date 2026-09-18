'use client';
import { ArrowUpRight, GitMerge, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Candidate, Run } from '@/lib/evolve/engine';
import { Block, View } from '@/lib/evolve/view';

// Renders a model-chosen view. Every block type here is in the registry that
// lib/evolve/view.ts validates against, so an unknown block never reaches this file.
// Class names are the existing run-display styles in app/globals.css.

function pickCandidates(run: Run, ids: string[]): Candidate[] {
  const pool = [...run.population, ...run.history.flat()];
  return ids
    .map((id) => pool.find((c) => c.id === id))
    .filter((c): c is Candidate => !!c)
    .filter((c, i, all) => all.findIndex((x) => x.id === c.id) === i);
}

function Specimen({ candidate, inspect }: { candidate: Candidate; inspect: (c: Candidate) => void }) {
  return (
    <section className={'block-candidate ' + candidate.status}>
      <div className="eyebrow">
        {candidate.role.toUpperCase()} / {candidate.status.toUpperCase()}
      </div>
      <h3>{candidate.name}</h3>
      <p>{candidate.mechanism}</p>
      {candidate.traits.length > 0 && (
        <div className="inherited-pills">
          {candidate.traits.slice(0, 3).map((t) => (
            <span key={t}>
              <GitMerge size={13} />
              {t}
            </span>
          ))}
        </div>
      )}
      <Button variant="outline" onClick={() => inspect(candidate)}>
        Inspect <ArrowUpRight />
      </Button>
    </section>
  );
}

export function ViewBlock({
  block,
  run,
  inspect,
}: {
  block: Block;
  run: Run;
  inspect: (c: Candidate) => void;
}) {
  switch (block.type) {
    case 'heading':
      return (
        <div className="block-heading">
          {block.eyebrow && <div className="eyebrow">{block.eyebrow}</div>}
          <h2>{block.text}</h2>
        </div>
      );
    case 'prose':
      return <p className="block-prose preserve-lines">{block.text}</p>;
    case 'callout':
      return (
        <div className={'block-callout ' + block.tone}>
          {block.tone === 'risk' && <Zap size={18} />}
          <p>{block.text}</p>
        </div>
      );
    case 'candidateGrid': {
      const candidates = pickCandidates(run, block.candidateIds);
      if (!candidates.length) return null;
      return (
        <div className="block-grid">
          {block.note && <p className="block-prose">{block.note}</p>}
          <div className="block-grid-items">
            {candidates.map((c) => (
              <Specimen key={c.id} candidate={c} inspect={inspect} />
            ))}
          </div>
        </div>
      );
    }
    case 'compareTable': {
      const candidates = pickCandidates(run, block.candidateIds);
      if (!candidates.length) return null;
      const cell = (c: Candidate, row: string) => {
        const value = (c as unknown as Record<string, unknown>)[row];
        return Array.isArray(value) ? value.join('; ') : String(value ?? '');
      };
      return (
        <div className="block-compare">
          <table>
            <thead>
              <tr>
                <th />
                {candidates.map((c) => (
                  <th key={c.id}>{c.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row}>
                  <th scope="row">{row.toUpperCase()}</th>
                  {candidates.map((c) => (
                    <td key={c.id}>{cell(c, row)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case 'constraintMatrix': {
      const candidates = pickCandidates(run, block.candidateIds);
      if (!candidates.length) return null;
      return (
        <div className="block-constraints">
          {candidates.map((c) => (
            <section key={c.id}>
              <h4>{c.name}</h4>
              {c.constraintChecks?.map((check) => (
                <p className={'constraint-finding ' + check.verdict} key={check.constraint}>
                  <strong>
                    {check.verdict.toUpperCase()} — {check.constraint}
                  </strong>
                  {check.reason}
                </p>
              ))}
              {c.fatalFlaws?.map((f) => (
                <p className="constraint-finding violated" key={f}>
                  {f}
                </p>
              ))}
            </section>
          ))}
        </div>
      );
    }
    case 'scoreBars': {
      const candidates = pickCandidates(run, block.candidateIds);
      if (!candidates.length) return null;
      return (
        <div className="block-scores-wrap">
          <p className="score-disclaimer">
            Model judgments about untested hypotheses, not measurements.
          </p>
          <div className="block-scores">
            {candidates.map((c) => (
            <section key={c.id}>
              <h4>{c.name}</h4>
              {block.dimensions.map((d) => (
                <div className="score-row" key={d}>
                  <span>{d}</span>
                  <i>
                    <b style={{ width: Math.max(0, Math.min(100, c.scores[d] ?? 0)) + '%' }} />
                  </i>
                  <span>{Math.round(c.scores[d] ?? 0)}</span>
                </div>
              ))}
              </section>
            ))}
          </div>
        </div>
      );
    }
    case 'changeList': {
      const candidates = pickCandidates(run, block.candidateIds);
      if (!candidates.length) return null;
      return (
        <div className="block-changes">
          {candidates.map((c) =>
            c.changes?.map((change, i) => (
              <div className="change-record" key={c.id + i}>
                <div className="eyebrow">{c.name}</div>
                <h4>{change.weakness}</h4>
                <p>
                  <strong>BEFORE</strong> {change.before}
                </p>
                <p>
                  <strong>AFTER</strong> {change.after}
                </p>
                <p>
                  <strong>TRADEOFF</strong> {change.tradeoff}
                </p>
                <p>
                  <strong>TEST</strong> {change.test}
                </p>
              </div>
            )),
          )}
        </div>
      );
    }
    case 'lineageTree': {
      const candidates = pickCandidates(run, block.candidateIds);
      if (!candidates.length) return null;
      const pool = [...run.population, ...run.history.flat()];
      return (
        <div className="block-lineage">
          {candidates.map((c) => (
            <section key={c.id}>
              <h4>{c.name}</h4>
              <p>
                {c.parents.length
                  ? 'Inherited from ' +
                    c.parents.map((p) => pool.find((x) => x.id === p)?.name ?? 'an earlier idea').join(', ')
                  : 'An independent starting point.'}
              </p>
              {c.traits.length > 0 && <p className="trait-list">{c.traits.join(' · ')}</p>}
            </section>
          ))}
        </div>
      );
    }
    case 'shockBanner': {
      const broken = pickCandidates(run, block.brokenIds);
      return (
        <div className="block-shock">
          <div className="eyebrow">ENVIRONMENTAL SHOCK</div>
          <h3>{block.title}</h3>
          <p className="preserve-lines">{block.detail}</p>
          {broken.length > 0 && (
            <p className="constraint-finding violated">
              Mechanism broken: {broken.map((c) => c.name).join(', ')}
            </p>
          )}
        </div>
      );
    }
    case 'forkSplit': {
      const candidates = pickCandidates(run, block.candidateIds);
      if (!candidates.length) return null;
      return (
        <div className="block-fork">
          <div className="eyebrow">THE CHOICE TURNS ON THIS</div>
          <h3>{block.question}</h3>
          <div className="block-grid-items">
            {candidates.map((c) => (
              <Specimen key={c.id} candidate={c} inspect={inspect} />
            ))}
          </div>
        </div>
      );
    }
    case 'experimentCard': {
      const [candidate] = pickCandidates(run, [block.candidateId]);
      if (!candidate?.outcome) return null;
      return (
        <section className="real-test">
          <div className="eyebrow">TRY TO PROVE IT WRONG — {candidate.name}</div>
          <p>{candidate.outcome.experiment}</p>
        </section>
      );
    }
  }
}

export function ViewBlocks({
  view,
  run,
  inspect,
}: {
  view: View;
  run: Run;
  inspect: (c: Candidate) => void;
}) {
  return (
    <div className="view-blocks">
      {view.blocks.map((block, i) => (
        <ViewBlock key={i} block={block} run={run} inspect={inspect} />
      ))}
      <p className="honesty">
        {run.mode === 'demo'
          ? 'This round’s layout is authored for the demonstration: '
          : 'This round’s layout was chosen by the model: '}
        {view.intent}
      </p>
    </div>
  );
}
