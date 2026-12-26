/**
 * @fileoverview Barrel re-export for all prompt builder modules.
 *
 * Provides a stable import path for services that construct model prompts
 * before delegating inference to provider adapters.
 */

export * from './news.prompts.js';
export * from './jobSearch.prompts.js';
