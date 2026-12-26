/**
 * @fileoverview Kanban-feature-local UI constants, label maps, board state helpers,
 * and drag-item types.
 */

import { type Variants } from 'framer-motion';
import { APPLICATION_STAGES, ApplicationStage, type Application } from '@/models/application';
import { type PublicJobPosting } from '@/models/jobPosting';
import { EASING_STANDARD } from '@/lib/motion';
export { PostingSortField, POSTING_SORT_LABELS } from '@/models/jobPosting';
export { EASING_STANDARD, EASING_SMOOTH } from '@/lib/motion';

/** Shared ease-out reveal for detail-panel tab sections. */
export const DETAIL_SECTION_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: EASING_STANDARD } },
};

/** Sand surface for idle stage columns (Midday tonal inset). */
export const COLUMN_SURFACE = '#f1f1f0';

/** Section-label treatment. */
export const SECTION_LABEL_CLS = 'font-display text-xs tracking-widest text-[#121212] uppercase';

/** Base chrome shared by board and posting cards: paper surface, canvas hairline border, 8px radius. */
export const CARD_BASE_CLS =
  'bg-card relative flex flex-col gap-1 rounded-lg border border-border p-3';

/** Flat hover affordance shared by interactive board and posting cards (sand fill, no shadow). */
export const CARD_HOVER_CLS = 'transition-colors duration-200 hover:bg-sand';

/** Card title treatment shared by board and posting cards. */
export const CARD_TITLE_CLS = 'font-display text-sm leading-tight font-semibold text-[#121212]';

/** Card subtitle (company name) treatment shared by board and posting cards. */
export const CARD_SUBTITLE_CLS = 'text-xs text-[#616161]';

/** Categorical spec line (location · contract · arrangement) shared by board and posting cards. */
export const CARD_SPEC_CLS = 'text-xs leading-snug text-[#616161]';

/** Emphasised salary figure, set apart on its own divided row. */
export const CARD_SALARY_CLS =
  'mt-2 border-t border-border pt-2 text-xs font-semibold text-[#121212] tabular-nums';

/** The four stage columns rendered on the board, in left-to-right order. */
export const BOARD_COLUMNS: { stage: ApplicationStage; label: string }[] = [
  { stage: ApplicationStage.Saved, label: 'Saved' },
  { stage: ApplicationStage.Applied, label: 'Applied' },
  { stage: ApplicationStage.Interview, label: 'Interview' },
  { stage: ApplicationStage.Offer, label: 'Offer' },
];

/** Ordered active stages shown in the application progress tracker. Mirrors board column order. */
export const PROGRESS_STAGES: readonly ApplicationStage[] = BOARD_COLUMNS.map(c => c.stage);

/** Terminal stage values as a union for exhaustive typing. */
export type TerminalStage = typeof ApplicationStage.Rejected | typeof ApplicationStage.Accepted;

/** Checks whether a stage is terminal and can be used as a TerminalStage key. */
export function isTerminalStage(stage: ApplicationStage): stage is TerminalStage {
  return stage === ApplicationStage.Rejected || stage === ApplicationStage.Accepted;
}

/** Badge label and color class for each terminal stage. */
export const TERMINAL_STAGE_META: Record<TerminalStage, { label: string; colorClass: string }> = {
  [ApplicationStage.Rejected]: { label: 'Rejected', colorClass: 'bg-red-100 text-red-700' },
  [ApplicationStage.Accepted]: { label: 'Accepted', colorClass: 'bg-green-100 text-green-700' },
};

export type ApplicationCards = Record<ApplicationStage, Application[]>;

/** Finds an application in a stage-indexed card record without object-entry casting. */
export function findApplicationInCards(
  cards: ApplicationCards,
  id: string,
): { stage: ApplicationStage; card: Application } | undefined {
  for (const stage of APPLICATION_STAGES) {
    const card = cards[stage].find(c => c.id === id);
    if (card) return { stage, card };
  }
  return undefined;
}

/** Tests applications across every stage without losing the stage-indexed record type. */
export function someApplicationInCards(
  cards: ApplicationCards,
  predicate: (application: Application) => boolean,
): boolean {
  return APPLICATION_STAGES.some(stage => cards[stage].some(predicate));
}

/** Maps every stage list in a stage-indexed card record while preserving the record shape. */
export function mapApplicationCards(
  cards: ApplicationCards,
  mapper: (stage: ApplicationStage, list: Application[]) => Application[],
): ApplicationCards {
  return {
    [ApplicationStage.Saved]: mapper(ApplicationStage.Saved, cards[ApplicationStage.Saved]),
    [ApplicationStage.Applied]: mapper(ApplicationStage.Applied, cards[ApplicationStage.Applied]),
    [ApplicationStage.Interview]: mapper(
      ApplicationStage.Interview,
      cards[ApplicationStage.Interview],
    ),
    [ApplicationStage.Offer]: mapper(ApplicationStage.Offer, cards[ApplicationStage.Offer]),
    [ApplicationStage.Rejected]: mapper(
      ApplicationStage.Rejected,
      cards[ApplicationStage.Rejected],
    ),
    [ApplicationStage.Accepted]: mapper(
      ApplicationStage.Accepted,
      cards[ApplicationStage.Accepted],
    ),
  };
}

/** Discriminated union describing what is being dragged. */
export type DragItemType =
  | { type: 'application'; applicationId: string; fromStage: ApplicationStage }
  | { type: 'posting'; postingId: string; posting: PublicJobPosting };
