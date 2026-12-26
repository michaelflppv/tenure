/**
 * @fileoverview Provides the roles available for comparison from kanban board.
 *
 * This hook reads applications cards from the kanban board and maps them into
 * ComparisonRole objects that can be selected in the comparison dialog.
 */

import { useMemo } from 'react';

import { useKanbanBoard } from '@/components/kanban/hooks/useKanbanBoard';
import type { ComparisonRole } from '@/models/comparisonRole';
import { useBoardStore } from '@/store/boardStore';

export function useKanbanRoles() {
  const { isLoading: isBoardLoading } = useKanbanBoard();
  const cards = useBoardStore(board => board.cards);

  // Convert applications into comparison roles (recompute only when cards changes).
  // `benefits` will be filled in by `useComparisonDetails`.
  const roles = useMemo(
    (): ComparisonRole[] =>
      [...cards.Saved, ...cards.Applied, ...cards.Interview, ...cards.Offer].map(application => ({
        id: application.id,
        title: application.jobTitle,
        companyName: application.companyName,
        stage: application.applicantStage,
        location: application.location || null,
        workArrangement: application.workArrangement || null,
        salaryMin: application.salaryMin || null,
        salaryMax: application.salaryMax || null,
        currency: application.currency || null,
        benefits: [],
        contractType: application.contractType || null,
      })),
    [cards],
  );

  return {
    isBoardLoading,
    roles,
  };
}
