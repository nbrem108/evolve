import type { Usage } from './engine';
import { PaidResponseError, Reasoner } from './astra';

// One OpenRouter key does both jobs: a writer model breeds the ideas, Jev judges them.
// Jev only decides (choice / score); it never writes text.

export const WRITER_MODEL = 'openai/gpt-6.2-astra';
export const JUDGE_MODEL = 'typesafe/jev-1.13';

export function createOpenRouterReasoner(apiKey: string, model = WRITER_MODEL): Reasoner {
  return async (instructions, input, schema, options = {}) => {
    // ponytail: fixed backoff on 429 (provider rate limit); a queue if parallel runs grow.
    let response: Response | undefined;
    for (const wait of [0, 20000, 60000]) {
      if (wait) await new Promise((r) => setTimeout(r, wait));
      response = await send();
      if (response.status !== 429) break;
    }
    return parse(response!);
    function send() {
      return fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: instructions },
          { role: 'user', content: input },
        ],
        reasoning: { effort: options.effort ?? 'medium' },
        max_tokens: options.maxOutput ?? 12000,
        response_format: { type: 'json_schema', json_schema: { name: 'evolve', strict: true, schema } },
        provider: { require_parameters: true },
        usage: { include: true },
      }),
      signal: AbortSignal.timeout(240000),
      });
    }
  };
  async function parse(response: Response) {
    if (!response.ok)
      throw new Error(
        response.status === 401
          ? 'OpenRouter credentials were rejected.'
          : response.status === 402
            ? 'OpenRouter is out of credit.'
            : response.status === 429
              ? 'OpenRouter is rate limited. Wait a minute and retry.'
            : `The writer model could not complete this request (${response.status}). Your previous state is safe.`,
      );
    const data = (await response.json()) as {
      choices?: Array<{ finish_reason?: string; message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number; cost?: number };
    };
    const usage: Usage = {
      calls: 1,
      input: data.usage?.prompt_tokens ?? 0,
      output: data.usage?.completion_tokens ?? 0,
      cost: data.usage?.cost ?? 0, // OpenRouter reports the billed amount directly.
    };
    const choice = data.choices?.[0];
    if (choice?.finish_reason === 'length')
      throw new PaidResponseError('The writer ran out of output budget. Usage was retained; retry to continue.', usage);
    if (!choice?.message?.content) throw new PaidResponseError('The writer did not return a structured answer.', usage);
    try {
      return { value: JSON.parse(choice.message.content), usage };
    } catch {
      throw new PaidResponseError('The writer returned an unreadable response.', usage);
    }
  }
}

export type JudgeQuestion =
  | { type: 'choice'; instructions: string; criteria: Record<string, string> }
  | { type: 'score'; instructions: string; criteria: string[] };
export type JudgeAnswer = { choice?: string; score?: number; confidence?: number };
export type Judge = (
  state: unknown,
  questions: Record<string, JudgeQuestion>,
) => Promise<{ answers: Record<string, JudgeAnswer>; usage: Usage }>;

export function createJevJudge(apiKey: string, model = JUDGE_MODEL): Judge {
  return async (state, questions) => {
    const response = await fetch('https://openrouter.ai/api/alpha/decisions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, state, questions }),
      signal: AbortSignal.timeout(60000),
    });
    if (!response.ok) throw new Error(`Jev could not judge this round (${response.status}).`);
    const data = (await response.json()) as {
      answers: Record<string, JudgeAnswer>;
      usage?: { input_tokens?: number; output_tokens?: number; cost?: number };
    };
    return {
      answers: data.answers,
      usage: {
        calls: 1,
        input: data.usage?.input_tokens ?? 0,
        output: data.usage?.output_tokens ?? 0,
        cost: data.usage?.cost ?? 0,
      },
    };
  };
}
