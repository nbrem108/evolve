import { limitedReasoner, limits, trialAvailable, TrialError } from '@/lib/evolve/trial';
import { Run, emptyUsage } from '@/lib/evolve/engine';
import { createReasoner } from '@/lib/evolve/astra';
import { createJevJudge, createOpenRouterReasoner, JUDGE_MODEL, WRITER_MODEL } from '@/lib/evolve/openrouter';
import { executeRun, Action } from '@/lib/evolve/runner';
// OpenRouter (writer + Jev judge) wins when its key is set; otherwise the original OpenAI path.
const openrouter = () => process.env.OPENROUTER_API_KEY;
const key = () => openrouter() ?? process.env.OPENAI_API_KEY;
const engine = () => {
  const k = openrouter();
  return k
    ? { reason: createOpenRouterReasoner(k), judge: createJevJudge(k), model: `${WRITER_MODEL} + ${JUDGE_MODEL}` }
    : { reason: createReasoner(key()!), judge: undefined, model: 'gpt-6-astra' };
};
export async function GET() {
  try {
    return Response.json(
      {
        available: !!key() && (await trialAvailable()),
        perVisitor: limits().perVisitor,
        model: key() ? engine().model : null,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return Response.json({ available: false }, { headers: { 'Cache-Control': 'no-store' } });
  }
}
export async function POST(req: Request) {
  if (!key())
    return Response.json(
      {
        error:
          'Live Astra is not connected. Authored demos remain available; real experiments require an API connection.',
      },
      { status: 503 },
    );
  let recovery: Run | null = null;
  try {
    if (Number(req.headers.get('content-length') ?? 0) > 600000)
      return Response.json({ error: 'Run is too large.' }, { status: 413 });
    const text = await req.text();
    if (text.length > 600000) return Response.json({ error: 'Run is too large.' }, { status: 413 });
    const { run, action = 'evolve' } = JSON.parse(text) as { run: Run; action: Action };
    if (
      !['evolve', 'compare', 'review'].includes(action) ||
      !run ||
      run.mode !== 'live' ||
      typeof run.problem !== 'string' ||
      run.problem.length > 4000 ||
      !Number.isInteger(run.generation) ||
      run.generation < 0 ||
      run.generation > 6 ||
      !Array.isArray(run.history) ||
      run.history.length !== run.generation ||
      !Array.isArray(run.population) ||
      !Array.isArray(run.constraints) ||
      run.constraints.length > 25 ||
      run.constraints.some((c) => typeof c !== 'string' || c.length > 500) ||
      !Array.isArray(run.steering) ||
      run.steering.length > 20
    )
      throw new Error('Invalid experiment state.');
    run.initialConstraints ??= [...run.constraints];
    run.baselineUsage ??= emptyUsage();
    run.evolutionUsage ??= emptyUsage();
    run.controlUsage ??= emptyUsage();
    run.comparison ??= null;
    run.decision ??= null;
    recovery = run;
    const { reason, judge } = engine();
    const result = await executeRun(
      run,
      action,
      limitedReasoner(req, key()!, reason),
      (r) => {
        recovery = r;
      },
      judge,
    );
    return Response.json(result);
  } catch (e) {
    return Response.json(
      {
        error: e instanceof Error ? e.message : 'Unable to continue. The previous experiment is preserved.',
        run: recovery,
      },
      { status: e instanceof TrialError ? 429 : 502 },
    );
  }
}
