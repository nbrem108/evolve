// Exercises the production reservation SQL against Postgres, with no model calls.
// Needs DATABASE_URL (e.g. `vercel env pull`). Refuses to run unless trial_calls is empty, and deletes its rows after.
import assert from 'node:assert/strict';
import { neon } from '@neondatabase/serverless';
import { loadTrial } from './evolve-modules.mjs';
if (!process.env.DATABASE_URL) {
  console.error('NOT RUN: DATABASE_URL is missing.');
  process.exit(2);
}
const t = await loadTrial();
const sql = neon(process.env.DATABASE_URL);
await sql.query(t.createSql);
const [{ n }] = await sql.query('SELECT COUNT(*)::int AS n FROM trial_calls');
if (n) {
  console.error(`NOT RUN: trial_calls has ${n} rows; this test needs an empty table.`);
  process.exit(2);
}
const l = { calls: 28, cents: 1500, dailyCents: 1000, perVisitor: 9 };
const reserve = async (visitor, day = '2026-09-17', cost = 60, finish = true) => {
  const id = crypto.randomUUID();
  const ok = await t.reserve(sql, id, 'test-' + visitor, day, cost, 1000000, l);
  if (ok && finish) await sql.query('UPDATE trial_calls SET finished = 1 WHERE id = $1', [id]);
  return ok;
};
try {
  const same = await Promise.all(Array.from({ length: 20 }, () => reserve('same')));
  assert.ok(same.filter(Boolean).length <= 9, 'per-network cap under concurrency');
  while (await reserve('same'));
  const [{ c }] = await sql.query("SELECT COUNT(*)::int AS c FROM trial_calls WHERE visitor = 'test-same'");
  assert.equal(c, 9);
  assert.ok(await reserve('other', undefined, 60, false));
  assert.ok(!(await reserve('other')), 'in-flight lock');
  await Promise.all(Array.from({ length: 30 }, (_, i) => reserve('v' + i)));
  const [{ s }] = await sql.query("SELECT SUM(reserved_cents)::int AS s FROM trial_calls WHERE day = '2026-09-17'");
  assert.ok(s <= 1000, 'daily cap');
  assert.ok(await reserve('same', '2026-09-18'), 'UTC day reset');
  await Promise.all(Array.from({ length: 30 }, (_, i) => reserve('n' + i, '2026-09-18')));
  const [{ count, total }] = await sql.query('SELECT COUNT(*)::int AS count, SUM(reserved_cents)::int AS total FROM trial_calls');
  assert.ok(total <= 1500 && count <= 28, 'lifetime caps');
  assert.ok(!(await reserve('extra', '2026-09-19', 1500)));
  console.log('PASS concurrent network quota, global daily cap, lifetime cap, in-flight lock, UTC reset; no AI calls made');
} finally {
  await sql.query("DELETE FROM trial_calls WHERE visitor LIKE 'test-%'");
}
