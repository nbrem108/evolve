import { env } from 'cloudflare:workers';
import type { Reasoner } from './astra';

// Reservations deliberately overestimate input tokens (UTF-8 bytes + overhead).
// They are never refunded, including provider failures, so retries cannot bypass the pool.
// Launch limits come from runtime vars (defaults: 1,500 reserved cents total, 1,000/day,
// 9 calls/network/day, 28 total calls). A full run is ~7 calls, so defaults allow ~3 public runs.
// Rates match the existing usage estimator; this is not billing reconciliation.
export const reserveSql = `INSERT INTO trial_calls (id, visitor, day, reserved_cents, started, finished)
 SELECT ?, ?, ?, ?, ?, 0
 WHERE (SELECT COUNT(*) FROM trial_calls) < ?
 AND (SELECT COALESCE(SUM(reserved_cents),0) FROM trial_calls) + ? <= ?
 AND (SELECT COALESCE(SUM(reserved_cents),0) FROM trial_calls WHERE day = ?) + ? <= ?
 AND (SELECT COUNT(*) FROM trial_calls WHERE visitor = ? AND day = ?) < ?
 AND NOT EXISTS (SELECT 1 FROM trial_calls WHERE visitor = ? AND finished = 0 AND started > ?)
 RETURNING id`;
export class TrialError extends Error {}
const vars = env as unknown as Record<string, string | undefined>;
const limit = (name: string, fallback: number) => {
  const n = Number(vars[name]);
  return Number.isInteger(n) && n >= 0 ? n : fallback;
};
export const limits = () => ({
  calls: limit('TRIAL_MAX_CALLS', 28),
  cents: limit('TRIAL_MAX_CENTS', 1500),
  dailyCents: limit('TRIAL_DAILY_CENTS', 1000),
  perVisitor: limit('TRIAL_CALLS_PER_VISITOR', 9),
});
function database() {
  if (!env.DB) throw new TrialError('Live trials are temporarily unavailable. Try a free example.');
  return env.DB;
}
export async function trialAvailable() {
  const row = await database()
    .prepare(
      'SELECT COUNT(*) AS calls, COALESCE(SUM(reserved_cents),0) AS total, COALESCE(SUM(CASE WHEN day = ? THEN reserved_cents ELSE 0 END),0) AS today FROM trial_calls',
    )
    .bind(new Date().toISOString().slice(0, 10))
    .first<{ calls: number; total: number; today: number }>();
  const l = limits();
  return !!row && row.calls < l.calls && row.total < l.cents && row.today < l.dailyCents;
}
export function limitedReasoner(req: Request, secret: string, reason: Reasoner): Reasoner {
  return async (instructions, input, schema, options = {}) => {
    const db = database();
    const ip = req.headers.get('CF-Connecting-IP');
    if (!ip) throw new TrialError('Live trials could not verify this connection. Try an example instead.');
    const bytes = new TextEncoder().encode(JSON.stringify({ instructions, input, schema })).byteLength + 4096;
    if (bytes > 100000)
      throw new TrialError(
        'This experiment has reached the live trial size limit. Your current results remain visible.',
      );
    const maxOutput = Math.min(12000, options.maxOutput ?? 12000);
    const reserved = Math.ceil((bytes * 10) / 10000 + (maxOutput * 50) / 10000);
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const visitor = Array.from(
      new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(ip))),
    )
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    const l = limits();
    const id = crypto.randomUUID(),
      now = Date.now(),
      day = new Date(now).toISOString().slice(0, 10);
    const row = await db
      .prepare(reserveSql)
      .bind(
        id,
        visitor,
        day,
        reserved,
        now,
        l.calls,
        reserved,
        l.cents,
        day,
        reserved,
        l.dailyCents,
        visitor,
        day,
        l.perVisitor,
        visitor,
        now - 300000,
      )
      .first();
    if (!row)
      throw new TrialError(
        `The live trial allowance is reached, or another call is still running on your network. Trials allow ${l.perVisitor} AI calls per network per UTC day and share a limited launch pool. Your current results are preserved; free examples remain available.`,
      );
    try {
      return await reason(instructions, input, schema, { ...options, maxOutput });
    } finally {
      await db.prepare('UPDATE trial_calls SET finished = 1 WHERE id = ?').bind(id).run();
    }
  };
}
