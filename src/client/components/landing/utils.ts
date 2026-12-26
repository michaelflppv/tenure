/**
 * @fileoverview Shared utility functions for the Tenure landing feature.
 *
 * @module landing/utils
 */

/**
 * Splits a sentence string into an array of `{ word, key }` objects for
 * per-word stagger animation.
 *
 * @param text - The input sentence to split on whitespace.
 * @returns Array of objects where `word` is the token and `key` is a stable
 *   React list key composed of the word and its position index.
 */
export function splitWords(text: string): Array<{ word: string; key: string }> {
  return text.split(' ').map((word, i) => ({ word, key: `${word}-${i}` }));
}
