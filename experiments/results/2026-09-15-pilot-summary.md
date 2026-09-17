# EVOLVE live Astra pilot — 15 September 2026

This record preserves the complete live pilot, including an invalid-generation failure and its separately recorded retry. It is evidence of system behavior, not proof that EVOLVE produces generally superior answers.

## Runtime verification

- Model requested and returned: `gpt-6-astra`
- API verification response: HTTP 200, completed
- Production site runtime secret: configured server-side as `OPENAI_API_KEY`
- Software integrity checks: 7 of 7 passed after the live runs

## Results

| Attempt | Case | Furthest generation | Result | Reported cost |
|---|---|---:|---|---:|
| Initial pilot | `small-network` | 6 | Unresolved fork: 2 approaches retained | $2.466 |
| Initial pilot | `food-waste` | 4 | Rejected generation 5 because a claimed mutation/crossbreed did not change its mechanism | $1.962 |
| Initial pilot | `quiet-news` | 6 | Unresolved fork: 2 approaches retained | $2.552 |
| Separate retry | `food-waste` | 6 | Unresolved fork: 2 approaches retained | $2.174 |

Reported total across the initial pilot and the transparent retry: **$9.153**. The small model-access verification call is not included in that benchmark total.

## Final retained approaches

- `small-network`: **One Decision, Then Close** and **Company Without Conversation**
- `food-waste` retry: **Same-Routine Durable Product Trial** and **Unchanged-Order Thermal Exposure Trial**
- `quiet-news`: **Municipal Deadline Renewal Pilot** and **Housing Reference License Renewal Pilot**

All six completed generations ended in forks. EVOLVE did not force a winner, and every final candidate explicitly reported `improved: false` relative to the initial direct answer because no real-world evidence had been collected.

## Interpretation

The pilot verifies that live Astra output can pass through EVOLVE's structured generation, ancestry, constraint, diversity, failure-gate, and open-outcome pipeline. It also verifies that the application rejects a model-labelled mutation when the causal mechanism is unchanged.

No strong-direct comparison or same-model review was run because the comparison protocol requires exactly one provisional survivor. The held-out human-review challenges remain withheld from both generation methods and are preserved in each manifest for independent review.

## Source records

- `2026-09-15T10-17-23-953Z/`: initial three-case pilot, including the failed food-waste attempt
- `2026-09-15T10-48-32-119Z/`: separate food-waste retry

