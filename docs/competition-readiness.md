# EVOLVE — Astra Challenge readiness

Checked 14 September 2026. This is a preparation record, not a submitted entry.

## Verified requirements and limits

Product Hunt's official announcement says to build something useful with Astra and launch on Product Hunt on Friday, 18 September 2026. A staff reply explicitly confirms the 18th as the required launch day. The contest page offers five prizes including a year of ChatGPT Pro, $10,000 in API credits and OpenAI promotion.

Sources:
- https://www.producthunt.com/p/producthunt/product-hunt-teams-up-with-openaidevs-for-the-gpt-6-astra-challenge
- https://www.producthunt.com/contests/gpt-6-astra-challenge

The linked launch guide redirects to a Notion page that could not be retrieved. The submission form requires sign-in. Detailed judging weights, any additional eligibility conditions, and the exact submission cutoff/timezone are unverified. The contest page's zeroed countdown is not sufficient evidence that submissions have closed. Do not claim eligibility has been fully confirmed.

## Product fit — our assessment, not official judging criteria

Position EVOLVE as a tool for founders and product teams making decisions with conflicting constraints. Its useful output is a testable mechanism and a falsification experiment. The model has substantive work: identify hidden assumptions, challenge causal mechanisms, salvage useful traits, and reason across contradictory requirements. Code owns ancestry, diversity, failure gates, state and usage.

Lead with: **Make the answers compete.**

Supporting explanation: **Watch ideas adapt under pressure, follow the traits that survive, and leave with a practical way to prove the answer wrong.**

Do not promise universally better answers, AGI, verified business viability, or percentage improvement from model-generated scores. Do not frame an authored demonstration as a recorded live run. The product's methods have not been independently validated.

## Concrete readiness gates

| Gate | Current state | Evidence required before submission |
|---|---|---|
| Distinct working experience | Implemented | Inspect desktop and mobile flow with a real run |
| Astra reasoning integration | Live pilot complete 15 Sep (4 runs, $9.15) | Done; see `experiments/results/2026-09-15-pilot-summary.md` |
| Why ideas changed | Structured before/after, weakness, tradeoff, test | At least one meaningful model-generated mutation |
| Failed-idea trait salvage | Ancestry retained and validated | Show a useful mechanism reaching a live descendant |
| Honest convergence | Zero, one, or two final candidates supported | Preserve failed and unresolved runs in the pilot record |
| Strong direct control | Implemented; forks now compare their top-ranked branch | One paired live comparison with actual spend disclosed (not yet run) |
| Method-concealed human review | Implemented | Record judgments from people who have not seen the lineage |
| Access for judges | Current Site remains owner-private | Arrange an accessible review link before submission |
| Launch date | September 18 verified | Schedule the Product Hunt launch explicitly |
| Full contest terms | Not verified | Read the linked guide and signed-in submission requirements |

## Pilot protocol

Use all three predeclared cases in `experiments/cases.json`, without selecting only flattering results. Each specifies constraints, success and a held-out human-review challenge. The runner withholds that final challenge from both answer-generation methods. Preserve every attempt, cost, failure and inconclusive result. Do not treat the optional same-model review as independent validation.

The control receives the final user constraints, substantial reasoning effort, and an output allowance based on the evolutionary calls' reported output. Actual spend can differ considerably. Label a ratio outside 0.8–1.25 as unmatched cost; that range is a declared engineering convention, not a scientific equivalence claim.

Human reviewers should evaluate the anonymized answers and their held-out challenge before seeing method labels or lineage. Record constraint violations, mechanism plausibility, failure modes, experiment quality and preference. Three cases establish a pilot, not statistical superiority. If evolution loses or ties, report it.

## Proposed 90-second demonstration

- 0–10 seconds: Enter the social-network problem with a small-team and tiny-audience constraint. Explain the question: does evolution earn its extra cost?
- 10–30 seconds: Show independent starting mechanisms and the contrarian/reframed branch.
- 30–50 seconds: Inspect one actual weakness, the resulting mechanism change, its tradeoff and inherited trait. Use a recorded real run, clearly labeled as playback if edited for time.
- 50–65 seconds: Show the environmental shock and why candidates fail. Preserve the entire history.
- 65–80 seconds: Show anonymized strong-direct versus evolved answers, then reveal methods and actual cost. Report a tie or loss honestly.
- 80–90 seconds: End on the inexpensive real-world falsification experiment, with an explicit stopping threshold.

No launch, public-access change, outreach or competition submission has been performed by this implementation.
