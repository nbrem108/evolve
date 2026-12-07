import { z } from 'zod';
import type { Candidate } from './engine';

// Server-driven view: the model chooses which blocks to show for a generation and
// in what order, from this fixed registry. The model never supplies markup, styles,
// component names or code, so an unexpected value can be dropped rather than rendered.
//
// The model refers to candidates by their exact name, because the application assigns
// candidate ids only after the model has replied. sanitizeView resolves those names to
// ids, and drops any name this generation does not contain.
export const blockTypes = [
  'heading',
  'prose',
  'candidateGrid',
  'compareTable',
  'constraintMatrix',
  'scoreBars',
  'changeList',
  'lineageTree',
  'shockBanner',
  'forkSplit',
  'experimentCard',
  'callout',
] as const;
export type BlockType = (typeof blockTypes)[number];
export const compareRows = [
  'mechanism',
  'assumptions',
  'advantages',
  'vulnerabilities',
  'dependencies',
  'traits',
] as const;
export type CompareRow = (typeof compareRows)[number];

export type Block =
  | { type: 'heading'; text: string; eyebrow?: string }
  | { type: 'prose'; text: string }
  | { type: 'candidateGrid'; candidateIds: string[]; note?: string }
  | { type: 'compareTable'; candidateIds: string[]; rows: CompareRow[] }
  | { type: 'constraintMatrix'; candidateIds: string[] }
  | { type: 'scoreBars'; candidateIds: string[]; dimensions: string[] }
  | { type: 'changeList'; candidateIds: string[] }
  | { type: 'lineageTree'; candidateIds: string[] }
  | { type: 'shockBanner'; title: string; detail: string; brokenIds: string[] }
  | { type: 'forkSplit'; candidateIds: string[]; question: string }
  | { type: 'experimentCard'; candidateId: string }
  | { type: 'callout'; tone: 'risk' | 'neutral' | 'result'; text: string };

export type View = { intent: string; blocks: Block[] };

const MAX_BLOCKS = 10;
const MAX_IDS = 8;
const text = (max: number) => z.string().trim().min(1).max(max);
const ids = z.array(z.string()).max(MAX_IDS);
const blockSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('heading'), text: text(120), eyebrow: text(60).optional() }),
  z.object({ type: z.literal('prose'), text: text(1200) }),
  z.object({ type: z.literal('candidateGrid'), candidateIds: ids, note: text(400).optional() }),
  z.object({ type: z.literal('compareTable'), candidateIds: ids, rows: z.array(z.enum(compareRows)).min(1).max(6) }),
  z.object({ type: z.literal('constraintMatrix'), candidateIds: ids }),
  z.object({ type: z.literal('scoreBars'), candidateIds: ids, dimensions: z.array(text(60)).max(10) }),
  z.object({ type: z.literal('changeList'), candidateIds: ids }),
  z.object({ type: z.literal('lineageTree'), candidateIds: ids }),
  z.object({ type: z.literal('shockBanner'), title: text(120), detail: text(1200), brokenIds: ids }),
  z.object({ type: z.literal('forkSplit'), candidateIds: ids, question: text(400) }),
  z.object({ type: z.literal('experimentCard'), candidateId: z.string() }),
  z.object({ type: z.literal('callout'), tone: z.enum(['risk', 'neutral', 'result']), text: text(600) }),
]);
export const viewSchema = z.object({ intent: text(200), blocks: z.array(blockSchema).min(1).max(MAX_BLOCKS) });

// JSON Schema for the model. Kept beside the zod schema it mirrors.
const str = { type: 'string' };
const strings = { type: 'array', items: str };
const object = (properties: Record<string, unknown>, required?: string[]) => ({
  type: 'object',
  additionalProperties: false,
  properties,
  required: required ?? Object.keys(properties),
});
export const viewOutputSchema = object({
  intent: str,
  blocks: {
    type: 'array',
    items: object({
      type: { type: 'string', enum: [...blockTypes] },
      text: str,
      eyebrow: str,
      title: str,
      detail: str,
      note: str,
      question: str,
      tone: { type: 'string', enum: ['risk', 'neutral', 'result'] },
      rows: { type: 'array', items: { type: 'string', enum: [...compareRows] } },
      dimensions: strings,
      candidateIds: strings,
      brokenIds: strings,
      candidateId: str,
    }),
  },
});

/**
 * Keeps only what the current run can actually render: known block types, ids that
 * exist in this generation, dimensions this run evaluates. Returns null when nothing
 * survives, so the caller can fall back to the default view instead of a blank page.
 */
export function sanitizeView(raw: unknown, candidates: Candidate[], dimensions: string[]): View | null {
  const parsed = viewSchema.safeParse(raw);
  if (!parsed.success) return null;
  const byRef = new Map<string, string>();
  for (const c of candidates) {
    byRef.set(c.id, c.id);
    byRef.set(c.name.trim().toLowerCase(), c.id);
  }
  const resolve = (ref: string) => byRef.get(ref.trim().toLowerCase()) ?? byRef.get(ref);
  const keepIds = (list: string[]) => [...new Set(list.map(resolve).filter(Boolean) as string[])];
  const blocks: Block[] = [];
  for (const block of parsed.data.blocks) {
    switch (block.type) {
      case 'heading':
      case 'prose':
      case 'callout':
        blocks.push(block);
        break;
      case 'experimentCard': {
        const id = resolve(block.candidateId);
        const candidate = candidates.find((c) => c.id === id);
        if (id && candidate?.outcome?.experiment) blocks.push({ ...block, candidateId: id });
        break;
      }
      case 'shockBanner':
        blocks.push({ ...block, brokenIds: keepIds(block.brokenIds) });
        break;
      case 'scoreBars': {
        const kept = keepIds(block.candidateIds);
        const dims = block.dimensions.filter((d) => dimensions.includes(d));
        if (kept.length) blocks.push({ ...block, candidateIds: kept, dimensions: dims.length ? dims : dimensions });
        break;
      }
      case 'changeList': {
        const kept = keepIds(block.candidateIds).filter((id) =>
          candidates.find((c) => c.id === id)?.changes?.length,
        );
        if (kept.length) blocks.push({ ...block, candidateIds: kept });
        break;
      }
      case 'constraintMatrix': {
        const kept = keepIds(block.candidateIds).filter((id) =>
          candidates.find((c) => c.id === id)?.constraintChecks?.length,
        );
        if (kept.length) blocks.push({ ...block, candidateIds: kept });
        break;
      }
      default: {
        const kept = keepIds(block.candidateIds);
        if (kept.length) blocks.push({ ...block, candidateIds: kept });
      }
    }
  }
  // A view of nothing but prose describes work the reader cannot inspect.
  if (!blocks.some((b) => 'candidateIds' in b || b.type === 'experimentCard')) return null;
  return { intent: parsed.data.intent, blocks };
}

/** The view used when the model supplies none, or supplies one that does not survive checks. */
export function defaultView(candidates: Candidate[], dimensions: string[]): View {
  const alive = candidates.filter((c) => c.status !== 'die');
  const shown = (alive.length ? alive : candidates).map((c) => c.id).slice(0, MAX_IDS);
  const blocks: Block[] = [{ type: 'candidateGrid', candidateIds: shown }];
  if (candidates.some((c) => c.changes?.length))
    blocks.push({ type: 'changeList', candidateIds: candidates.filter((c) => c.changes?.length).map((c) => c.id) });
  if (candidates.some((c) => c.constraintChecks?.length))
    blocks.push({ type: 'constraintMatrix', candidateIds: shown });
  blocks.push({ type: 'scoreBars', candidateIds: shown, dimensions });
  return { intent: 'Default view: the model supplied no usable layout for this generation.', blocks };
}
