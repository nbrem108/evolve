'use client';
import { ArrowRight, ArrowUpRight, Download, GitBranch, GitMerge, FlaskConical, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Run, Candidate, Answer, comparableSpend, comparisonBudget } from '@/lib/evolve/engine';
export function exportRun(run: Run) {
  const blob = new Blob(
    [
      JSON.stringify(
        {
          format: 'evolve-experiment-v2',
          exportedAt: new Date().toISOString(),
          evidenceStatus: run.mode === 'demo' ? 'AUTHORED_DEMO' : 'MODEL_GENERATED_UNVALIDATED',
          ...run,
        },
        null,
        2,
      ),
    ],
    { type: 'application/json' },
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `evolve-${run.id.slice(0, 8)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function Outcome({
  run,
  inspect,
  onEvidence,
  onLineage,
}: {
  run: Run;
  inspect: (c: Candidate) => void;
  onEvidence: () => void;
  onLineage: () => void;
}) {
  const decision = run.decision;
  const alive = run.population.filter((c) => c.status !== 'die');
  const survivor = alive[0];
  const conclusion = run.conclusion ?? survivor?.outcome;
  if (decision && decision.kind !== 'single')
    return (
      <div className="survivor unresolved">
        <div className="eyebrow">
          GENERATION 06 / {decision.kind === 'fork' ? 'UNRESOLVED FORK' : 'NO VIABLE CANDIDATE'}
        </div>
        <h2>{decision.kind === 'fork' ? 'Keep the question open.' : 'No answer earned survival.'}</h2>
        <p className="resolution-explanation">{decision.explanation}</p>
        <div className="remaining-branches">
          {(decision.kind === 'fork' ? alive : run.population).map((c) => (
            <section key={c.id}>
              <div className="eyebrow">
                {decision.kind === 'fork' ? 'PROVISIONAL APPROACH' : 'REJECTED APPROACH'}
              </div>
              <h3>{c.name}</h3>
              <p>{c.mechanism}</p>
              {c.constraintChecks
                ?.filter((x) => x.verdict !== 'met')
                .map((x) => (
                  <p className={'constraint-finding ' + x.verdict} key={x.constraint}>
                    <strong>
                      {x.verdict.toUpperCase()} — {x.constraint}
                    </strong>
                    {x.reason}
                  </p>
                ))}
              {c.fatalFlaws?.map((f) => (
                <p className="constraint-finding violated" key={f}>
                  {f}
                </p>
              ))}
              <h4>WHAT TO TEST</h4>
              <p>{c.outcome?.experiment ?? 'Identify a test of the blocking assumption.'}</p>
              <Button variant="outline" onClick={() => inspect(c)}>
                Inspect the ancestry <ArrowUpRight />
              </Button>
            </section>
          ))}
        </div>
        <div className="real-test">
          <div className="eyebrow">UNCERTAINTY IS A RESULT</div>
          <h3>
            {decision.kind === 'fork'
              ? 'Run the discriminating experiments.'
              : 'Test the blocking assumptions.'}
          </h3>
          <p className="preserve-lines">{decision.nextTest}</p>
        </div>
        <div className="result-actions">
          <Button variant="outline" onClick={onLineage}>
            <GitBranch />
            Trace the ancestry
          </Button>
          <Button variant="outline" onClick={() => exportRun(run)}>
            <Download />
            Export experiment
          </Button>
        </div>
      </div>
    );
  if (!survivor || !conclusion)
    return (
      <div className="journal">
        <h2>The result is not available yet.</h2>
        <p>Complete the experiment to inspect its outcome.</p>
      </div>
    );
  return (
    <div className="survivor">
      <div className="survivor-hero">
        <div>
          <div className="eyebrow">
            <span className="live-dot" /> GENERATION 06 / PROVISIONAL SURVIVOR
          </div>
          <h2>{survivor.name}</h2>
          <p>{survivor.thesis}</p>
          <div className="inherited-pills">
            {survivor.traits.map((t) => (
              <span key={t}>
                <GitMerge size={13} />
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="survival-seal">
          <GitBranch size={45} />
          <span>
            ADAPTED.
            <br />
            NOT PROVEN.
          </span>
        </div>
      </div>
      <div className="result-grid">
        {[
          ['01', 'WHY IT REMAINS', conclusion.why],
          ['02', 'WHAT KILLED ITS ANCESTORS', conclusion.ancestors],
          ['03', 'TRAITS IT INHERITED', conclusion.inherited],
          ['04', 'ASSUMPTIONS THAT REMAIN', conclusion.assumptions],
        ].map(([n, t, v]) => (
          <section key={n}>
            <span className="result-number">{n}</span>
            <div>
              <h3>{t}</h3>
              <p>{v}</p>
            </div>
          </section>
        ))}
      </div>
      <div className="killer">
        <Zap size={20} />
        <div>
          <h3>WHAT COULD STILL KILL IT</h3>
          <p>{conclusion.killer}</p>
        </div>
      </div>
      <section className="real-test">
        <div>
          <div className="eyebrow">THE NEXT GENERATION HAPPENS IN THE REAL WORLD</div>
          <h3>Try to prove it wrong.</h3>
        </div>
        <p>{conclusion.experiment}</p>
      </section>
      <section className="comparison">
        <div className="comparison-heading">
          <h3>What changed from the first instinct?</h3>
          <span>{run.mode === 'demo' ? 'AUTHORED DEMONSTRATION' : 'MODEL HYPOTHESIS · NOT VALIDATED'}</span>
        </div>
        <div className="comparison-columns">
          <div>
            <span className="eyebrow">FIRST INSTINCT / UNCHANGED</span>
            <p>{run.baseline}</p>
          </div>
          <div>
            <span className="eyebrow accent">EVOLVED APPROACH</span>
            <p>{survivor.mechanism}</p>
          </div>
        </div>
        <p className="comparison-verdict">{conclusion.comparison}</p>
        <p className="honesty">
          {run.mode === 'demo'
            ? 'This is an authored demonstration, not evidence that evolution outperforms a direct answer. Demo interventions do not recompute this authored conclusion.'
            : 'The same model generated and challenged these approaches. A compelling ancestry is not evidence of improvement. Test against a stronger direct answer and inspect the actual cost.'}
        </p>
        {run.steering.length > 0 && (
          <p className="honesty">
            The problem was steered after the first instinct. That initial answer did not receive your later
            instructions; the stronger direct comparator will.
          </p>
        )}
      </section>
      <div className="result-actions">
        <Button onClick={onEvidence}>
          Does evolution earn its cost? <ArrowRight />
        </Button>
        <Button variant="outline" onClick={onLineage}>
          <GitBranch />
          Trace ancestry
        </Button>
        <Button variant="outline" onClick={() => exportRun(run)}>
          <Download />
          Export experiment
        </Button>
      </div>
    </div>
  );
}
function AnswerView({ answer }: { answer: Answer }) {
  return (
    <>
      <h4>MECHANISM</h4>
      <p>{answer.mechanism}</p>
      <h4>ASSUMPTIONS</h4>
      {answer.assumptions.map((x, i) => (
        <p key={i}>— {x}</p>
      ))}
      <h4>FAILURE MODES</h4>
      {answer.risks.map((x, i) => (
        <p key={i}>— {x}</p>
      ))}
      <h4>CHEAPEST FALSIFICATION EXPERIMENT</h4>
      <p>{answer.experiment}</p>
    </>
  );
}
export function Evidence({
  run,
  busy,
  available,
  onAction,
  onUpdate,
}: {
  run: Run;
  busy: boolean;
  available: boolean;
  onAction: (action: 'compare' | 'review') => void;
  onUpdate: (r: Run) => void;
}) {
  const comparison = run.comparison;
  const spend = comparableSpend(run);
  const demo = run.mode === 'demo';
  const final = !!run.finalGeneration;
  const canCompare = final && !demo && !!run.decision && run.decision.kind !== 'none';
  return (
    <div className="evidence">
      <div className="eyebrow">THE CLAIM, ON TRIAL</div>
      <h2>Make evolution earn its keep.</h2>
      <p className="evidence-intro">
        The experiment isn’t finished because the tree looks convincing. Judge the answers, inspect the costs,
        then test the assumptions.
      </p>
      <div className="evidence-standard">
        <span>THE STANDARD</span>
        <p>
          Explicit constraints. A plausible mechanism. Visible failure modes. A cheap experiment that can
          prove the idea wrong.
        </p>
      </div>
      {!comparison ? (
        <section className="comparison-setup">
          <h3>A stronger control.</h3>
          <p>
            Give Astra the same final problem and constraints, substantial reasoning time, and no access to
            the evolutionary history. Compare the resulting answers with their methods concealed.
          </p>
          <div className="evidence-protocol">
            <div>
              <span>01</span>
              <p>Preserve the first instinct independently.</p>
            </div>
            <div>
              <span>02</span>
              <p>
                Give the strong direct answer an output ceiling based on evolution’s reported output tokens.
              </p>
            </div>
            <div>
              <span>03</span>
              <p>
                Randomize A/B order. Record your preference before revealing which method produced each
                answer.
              </p>
            </div>
            <div>
              <span>04</span>
              <p>Inspect actual spend. A shared allowance does not mean equal consumption.</p>
            </div>
          </div>
          {demo ? (
            <p className="evidence-blocker">
              <FlaskConical />
              Authored demos cannot produce real comparison evidence. Start a live experiment
              {!available ? ' after connecting Astra' : ''}.
            </p>
          ) : !final ? (
            <p className="evidence-blocker">
              Complete the generations first. The original first instinct remains unchanged.
            </p>
          ) : run.decision?.kind === 'none' ? (
            <p className="evidence-blocker">
              No approach survived, so there is no evolved answer to compare. Test the blocking assumptions
              instead.
            </p>
          ) : (
            <>
              {run.decision?.kind === 'fork' && (
                <p className="budget-note">
                  This run ended in a fork. The comparison uses the branch ranked highest by the app’s
                  selection score, fixed before any answer is seen. The other branch stays open and still
                  needs its own experiment.
                </p>
              )}
              <p className="budget-note">
                Direct answer: up to {comparisonBudget(run).toLocaleString()} output tokens, including
                reasoning. At most approximately ${((comparisonBudget(run) * 50) / 1e6).toFixed(2)} in output
                charges, plus input. It may consume less. Existing evolution: ~$
                {run.evolutionUsage.cost.toFixed(2)}.
              </p>
              <Button
                disabled={busy || !canCompare}
                onClick={() => onAction('compare')}
                className="evidence-cta"
              >
                {busy ? 'Generating an independent answer…' : 'Run the strong direct comparison'}
                <ArrowRight />
              </Button>
            </>
          )}
        </section>
      ) : (
        <>
          <div className="blind-heading">
            <h3>
              {comparison.revealed ? 'Methods revealed.' : 'Which answer gives you a better next action?'}
            </h3>
            <span>{comparison.revealed ? 'REVIEW YOUR CHOICE' : 'METHODS CONCEALED'}</span>
          </div>
          <div className="blind-answers">
            {(['A', 'B'] as const).map((label) => (
              <section key={label}>
                <div className="answer-label">
                  <span>{label}</span>
                  {comparison.revealed && (
                    <strong>
                      {label === comparison.evolvedLabel
                        ? comparison.fromFork
                          ? 'EVOLVED APPROACH (TOP FORK BRANCH)'
                          : 'EVOLVED APPROACH'
                        : 'STRONG DIRECT ANSWER'}
                    </strong>
                  )}
                </div>
                <AnswerView answer={comparison.answers[label]} />
              </section>
            ))}
          </div>
          {!comparison.revealed ? (
            <div className="blind-vote">
              <p>
                Choose before seeing the methods or model review. This is your qualitative judgment, not a
                controlled external study. If you have seen the lineage, you may recognize an answer; use
                fresh reviewers for independent preferences.
              </p>
              <div>
                {(['A', 'B', 'tie', 'neither'] as const).map((choice) => (
                  <Button
                    key={choice}
                    variant="outline"
                    disabled={busy}
                    onClick={() =>
                      onUpdate({ ...run, comparison: { ...comparison, humanChoice: choice, revealed: true } })
                    }
                  >
                    {choice === 'tie'
                      ? 'No meaningful difference'
                      : choice === 'neither'
                        ? 'Neither is good enough'
                        : `Prefer ${choice}`}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="human-verdict">
                <span>YOUR ASSESSMENT</span>
                <strong>
                  {comparison.humanChoice === 'A' || comparison.humanChoice === 'B'
                    ? comparison.humanChoice === comparison.evolvedLabel
                      ? 'You preferred the evolved approach.'
                      : 'You preferred the direct answer.'
                    : comparison.humanChoice === 'tie'
                      ? 'You found no meaningful difference.'
                      : 'Neither answer was good enough.'}
                </strong>
              </div>
              <section className="actual-spend">
                <h3>Did the budgets actually match?</h3>
                <table>
                  <thead>
                    <tr>
                      <th>Method</th>
                      <th>Calls</th>
                      <th>Output tokens</th>
                      <th>Est. cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['First instinct', run.baselineUsage],
                      ['Evolution', run.evolutionUsage],
                      ['Strong direct', comparison.usage],
                      ['Model review', comparison.reviewUsage],
                    ].map(([name, usage]) => {
                      const u = usage as Run['usage'];
                      return (
                        <tr key={name as string}>
                          <td>{name as string}</td>
                          <td>{u.calls}</td>
                          <td>{u.output.toLocaleString()}</td>
                          <td>${u.cost.toFixed(3)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <p>
                  {spend
                    ? spend.comparable
                      ? `Actual spending was within the declared comparison range (direct/evolution: ${spend.ratio.toFixed(2)}×; range: 0.8–1.25×). This small-sample judgment does not establish general superiority.`
                      : `Spending was not comparable (direct/evolution: ${spend.ratio.toFixed(2)}×). Do not report this as a matched-cost win.`
                    : 'No spending comparison is available.'}
                </p>
                {comparison.scopeChanged && (
                  <p>
                    The direct comparator received all final constraints. The first instinct did not receive
                    later steering.
                  </p>
                )}
                <p className="honesty">
                  Reasoning output is included. Costs use published token rates and exclude unreported
                  network-failure charges. Output allowance and actual cost are different measurements.
                </p>
              </section>
              {comparison.review ? (
                <section className="model-review">
                  <div className="eyebrow">SAME-MODEL REVIEW / UNVALIDATED</div>
                  <h3>
                    {comparison.review.choice === 'A' || comparison.review.choice === 'B'
                      ? `Reviewer preferred ${comparison.review.choice === comparison.evolvedLabel ? 'evolution' : 'the direct answer'}.`
                      : comparison.review.choice === 'tie'
                        ? 'Reviewer found no meaningful difference.'
                        : comparison.review.choice === 'neither'
                          ? 'Reviewer rejected both answers.'
                          : 'Reviewer found insufficient evidence.'}
                  </h3>
                  <p>{comparison.review.reason}</p>
                  {[
                    ['Constraints', comparison.review.constraintFindings],
                    ['Failure modes', comparison.review.failureFindings],
                    ['Experiment quality', comparison.review.experimentFindings],
                    ['Limits', comparison.review.limitations],
                  ].map(([title, text]) => (
                    <div key={title}>
                      <h4>{title}</h4>
                      <p>{text}</p>
                    </div>
                  ))}
                </section>
              ) : (
                <div className="review-control">
                  <p>
                    Optional: ask Astra to critique the anonymized answers against the same rubric. This is a
                    fresh call with no lineage or method labels, but it still shares the generating model’s
                    biases. Up to ~${((5000 * 50) / 1e6).toFixed(2)} in output charges, plus input.
                  </p>
                  <Button variant="outline" disabled={busy} onClick={() => onAction('review')}>
                    {busy ? 'Reviewing the answers…' : 'Add a method-blind model critique'}
                  </Button>
                </div>
              )}
            </>
          )}
        </>
      )}
      <div className="evidence-footer">
        <span>No live evidence is claimed from authored scenarios.</span>
        <Button
          variant="outline"
          disabled={!!comparison && !comparison.revealed}
          onClick={() => exportRun(run)}
        >
          <Download />
          Export full experiment
        </Button>
      </div>
    </div>
  );
}
