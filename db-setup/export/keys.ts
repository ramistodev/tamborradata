import { createHash } from 'node:crypto';

/** The normalization of `participants.name_key`: no accents, lowercase. */
export const toKey = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Always the same id for the same text, so exporting again does not change every row. */
export function toUuid(text: string): string {
  const hash = createHash('sha256').update(text).digest('hex');

  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    `4${hash.slice(13, 16)}`,
    `8${hash.slice(17, 20)}`,
    hash.slice(20, 32),
  ].join('-');
}
