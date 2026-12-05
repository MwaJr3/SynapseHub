/**
 * @typedef {object} Pattern
 * @property {string} id        stable identifier, quoted in findings. `P01`–`P76` are the
 *                              76 canonical patterns, numbered as in the pattern write-ups
 *                              (and as `P1`–`P76` in engine/patterns.ts); `X01+` are
 *                              Northstar extensions that are not among the 76.
 * @property {string} name
 * @property {string} group
 * @property {string[]} checks  engine rule ids that can prove a violation
 * @property {string} skill     skill that owns the judgement
 * @property {string} claim     the standard the pattern is held to, in one sentence
 * @property {string} tagline   the pattern's one-line hook (empty for extensions)
 * @property {string|null} legacyId  the id this pattern had before the numbering was unified
 */

/*
 * Pattern ids are zero-padded here (P05, not P5) because severities are also called
 * P0–P3: an unpadded P1 would be ambiguous in a report. engine/patterns.ts uses the
 * unpadded form; P05 and P5 are the same pattern.
 */

/** @type {Pattern[]} */
import { PATTERN_CATALOGUE } from './catalogue.generated.mjs';

export const PATTERNS = PATTERN_CATALOGUE;

/* original catalogue moved to catalogue.json */
/** Look up a pattern by id. */
export function patternById(id) {
  return PATTERNS.find((pattern) => pattern.id === id) ?? null;
}

/** Translate an id from before the numbering was unified (v1.0.x reports). */
export function patternByLegacyId(id) {
  return PATTERNS.find((pattern) => pattern.legacyId === id) ?? null;
}

/** The engine/patterns.ts id for a CLI id (`P05` → `P5`); extensions have none. */
export function engineId(id) {
  return /^P\d\d$/.test(id) ? 'P' + Number(id.slice(1)) : null;
}

/** Which patterns have no automated check, and therefore need eyes. */
export function unautomated() {
  return PATTERNS.filter((pattern) => pattern.checks.length === 0).map((pattern) => pattern.id);
}
