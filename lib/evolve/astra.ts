import type { Usage } from './engine';
export type ReasonOptions = { maxOutput?: number; effort?: 'medium' | 'high' };
export type Reasoner = (
  instructions: string,
  input: string,
  schema: unknown,
  options?: ReasonOptions,
) => Promise<{ value: unknown; usage: Usage }>;
export class PaidResponseError extends Error {
  constructor(
    message: string,
    public usage: Usage,
  ) {
    super(message);
  }
}
export function createReasoner(apiKey: string): Reasoner {
  return async (instructions, input, schema, options = {}) => {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-6-astra',
        instructions,
        input,
        reasoning: { effort: options.effort ?? 'medium' },
        max_output_tokens: options.maxOutput ?? 12000,
        store: false,
        text: { format: { type: 'json_schema', name: 'evolve', strict: true, schema } },
      }),
      signal: AbortSignal.timeout(240000),
    });
    if (!response.ok)
      throw new Error(
        response.status === 401
          ? 'Astra credentials were rejected.'
          : response.status === 429
            ? 'Astra is rate limited or the API budget is exhausted.'
            : 'Astra could not complete this request. Your previous state is safe.',
      );
    const data = (await response.json()) as {
      status: string;
      output: Array<{ content?: Array<{ type: string; text?: string }> }>;
      usage?: {
        input_tokens: number;
        output_tokens: number;
        input_tokens_details?: { cached_tokens?: number };
      };
    };
    const inputTokens = data.usage?.input_tokens ?? 0,
      outputTokens = data.usage?.output_tokens ?? 0,
      cached = data.usage?.input_tokens_details?.cached_tokens ?? 0;
    const usage = {
      calls: 1,
      input: inputTokens,
      output: outputTokens,
      cost: ((inputTokens - cached) * 10 + cached + outputTokens * 50) / 1e6,
    };
    if (data.status !== 'completed')
      throw new PaidResponseError(
        'Astra returned an incomplete answer. Reported token usage was retained; retry to continue.',
        usage,
      );
    const output = data.output.flatMap((o) => o.content ?? []).find((o) => o.type === 'output_text')?.text;
    if (!output) throw new PaidResponseError('Astra did not return a structured answer.', usage);
    try {
      return { value: JSON.parse(output), usage };
    } catch {
      throw new PaidResponseError('Astra returned an unreadable response.', usage);
    }
  };
}
