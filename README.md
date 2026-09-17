# EVOLVE

An evolutionary-idea prototype: six generations, explicit lineage, extinct-trait salvage, mutation, crossbreeding, environmental shocks, steering, and falsification-first outcomes.

## What is real

The five demo scenarios are authored. They demonstrate interaction and application-side selection; they are not evidence of model improvement. Free-form demo steering is recorded but not semantically evaluated. The live Astra integration was exercised in a paid pilot on 15 September 2026 (four runs, $9.15 reported; see `experiments/results/2026-09-15-pilot-summary.md`). `OPENAI_API_KEY` is configured server-side on the deployment. All pilot runs ended in forks, so no strong-direct comparison has yet run live.

## Evaluation protocol

Live runs use one independent first-instinct call plus six population-wide evolution calls. An optional stronger direct answer adds one call; an optional method-concealed model critique adds one more. App code assigns IDs, validates ancestry and mutation records, checks complete constraint coverage, penalizes shared assumptions, and protects different early directions. Explicit constraint violations and fatal flaws override averaged scores.

Final selection may retain zero, one or two candidates. Close or uncertain alternatives remain a fork. A fork can still be compared: the app uses the branch with the highest selection score, fixed before any answer is generated, and the other branch stays open. Zero surviving candidates is a valid outcome. A final mutation must specify the actual before/after mechanism, weakness addressed, tradeoff, and falsification test. Renaming an unchanged mechanism cannot count as mutation.

The strong direct answer receives final user constraints and a substantial output allowance based on evolution's reported output. It receives no evolutionary history or first instinct. Actual spending is reported independently. A direct/evolution cost ratio outside 0.8–1.25 is labeled unmatched; the range is a disclosed heuristic. Method labels are randomized and concealed until a human preference is recorded. A user who already viewed the lineage may recognize an answer; independent reviewers should not see it beforehand. A fresh Astra review can inspect anonymized answers but shares model biases and is never described as independent empirical validation.

All scores and improvements remain unvalidated model judgments until tested in the real world. There is no claim of universal superiority.

## Source

- `lib/evolve/engine.ts`: types, selection/failure gates, similarity, ancestry/change validation, final resolution.
- `lib/evolve/runner.ts`: injectable reasoning orchestration, prompt/schema contracts, baseline recovery, direct comparison and review.
- `lib/evolve/astra.ts`: strict structured Responses API client for `gpt-6-astra`, usage and paid-error tracking.
- `lib/evolve/demo.ts`: explicitly authored scenarios and their illustrative changes.
- `components/evolve/results.tsx`: unresolved/rejected outcomes, method-concealed comparisons, spend and export.
- `lib/evolve/trial.ts`: public live-trial spending pool and per-network limits backed by Neon Postgres (advisory-locked reservations).
- `app/api/evolve/route.ts`: server-only secret integration and API adapter.
- `docs/competition-readiness.md`: verified competition facts, unverified rules, readiness gates and proposed demo.
- `experiments/cases.json`: three predeclared pilot cases, success criteria and held-out human-review challenges.

## Run checks

`node scripts/test-evolve.mjs` checks software behavior using synthetic fixtures, not live model quality. Tests cover demo history and trait salvage, failed-constraint gates, zero/one/two outcomes, uncertainty protection, fake-mutation rejection, baseline preservation after billed failures, context separation for strong-direct and review calls, and fork comparison selection.

`node --env-file=.env.local scripts/test-trial.mjs` runs the trial reservation SQL against Postgres under concurrency, with no model calls. It refuses to run unless `trial_calls` is empty and deletes its own rows afterwards.

`node scripts/benchmark-evolve.mjs` prints instructions without making a model call. For a paid pilot, supply `OPENAI_API_KEY` securely and run `node scripts/benchmark-evolve.mjs --live --max-usd=15`. Optional: `--case=food-waste`. The runner saves every attempt, including failed or inconclusive runs, under `experiments/results/`. The cost guard reserves a conservative estimate before each call; provider billing and unreported network failures can differ. The held-out challenge is never sent to the generator, comparator, or same-model reviewer. Have fresh human reviewers apply it.

## Runtime and limitations

The app is a standard Next.js project deployed on Vercel (`pnpm dev`, `pnpm build`). `DATABASE_URL` comes from the Neon Marketplace integration; `vercel env pull` fetches it locally. Visitors are identified by an HMAC of Vercel's `x-real-ip` header. Configure `OPENAI_API_KEY` as a server-side runtime secret, never a public browser variable. Public live trials draw from a shared pool set by `TRIAL_MAX_CALLS` (default 28), `TRIAL_MAX_CENTS` (1500), `TRIAL_DAILY_CENTS` (1000) and `TRIAL_CALLS_PER_VISITOR` (9). A full run uses about 7 calls, so the defaults allow roughly three public runs in total; after that only the authored demos work. Reserved spend is never refunded. State is in-memory in the browser and resets on refresh; export the experiment to retain it. The browser-held record is inspectable but not a signed/tamper-evident audit log. There is no durable job queue or per-account spending enforcement. The benchmark harness persists checkpoints after each successful generation. An in-flight call completes even if playback is paused.

Usage includes reasoning output and reported failed-response usage. Estimated short-context rates: $10/million input, $1/million cached input, $50/million output, per https://developers.openai.com/api/docs/models/gpt-6-astra . Unreported provider usage cannot be reconstructed.

Production build, TypeScript and lint checks pass. A paid live pilot has run. A live strong-direct comparison, full browser QA on desktop and mobile, and independent human review remain pending.
