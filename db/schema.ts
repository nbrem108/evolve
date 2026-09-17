import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
export const trialCalls = sqliteTable('trial_calls', {
  id: text('id').primaryKey(),
  visitor: text('visitor').notNull(),
  day: text('day').notNull(),
  reservedCents: integer('reserved_cents').notNull(),
  started: integer('started').notNull(),
  finished: integer('finished').notNull().default(0),
});
