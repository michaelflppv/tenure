/**
 * @fileoverview Draggable job posting card for the Job Search panel.
 */

import { useDraggable } from '@dnd-kit/core';
import { motion, useReducedMotion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '@/lib/utils.ts';
import { useBoardStore } from '@/store/boardStore.ts';
import { useAuth } from '@/hooks/useAuth.ts';
import { formatSalaryLabel } from '@/components/kanban/utils';
import type { PublicJobPosting as JobPosting } from '@/models/jobPosting';
import {
  CARD_BASE_CLS,
  CARD_HOVER_CLS,
  CARD_TITLE_CLS,
  CARD_SUBTITLE_CLS,
  CARD_SPEC_CLS,
  CARD_SALARY_CLS,
  type DragItemType,
} from '@/components/kanban/types';
import { CONTRACT_TYPE_LABELS, WORK_ARRANGEMENT_LABELS } from '@/models/jobPosting';
import { formatLocation } from '@/utils/formatLocation';

interface PostingCardProps {
  posting: JobPosting;
}

/** Shared card body used by both PostingDragCard and PostingCard. */
function PostingCardBody({
  posting,
  salaryLabel,
  titleClassName,
}: {
  posting: JobPosting;
  salaryLabel: string | null;
  titleClassName?: string;
}) {
  const specItems = [
    formatLocation(posting.location),
    posting.contractType ? CONTRACT_TYPE_LABELS[posting.contractType] : null,
    posting.workArrangement ? WORK_ARRANGEMENT_LABELS[posting.workArrangement] : null,
  ].filter(Boolean) as string[];

  return (
    <>
      <p className={cn(CARD_TITLE_CLS, titleClassName)}>{posting.title}</p>
      <p className={CARD_SUBTITLE_CLS}>{posting.companyName}</p>
      {specItems.length > 0 && <p className={CARD_SPEC_CLS}>{specItems.join(' · ')}</p>}
      {salaryLabel && <p className={CARD_SALARY_CLS}>{salaryLabel}</p>}
    </>
  );
}

/** Ghost card rendered in the DragOverlay while a posting is being dragged. */
export function PostingDragCard({ posting }: { posting: JobPosting }) {
  const salaryLabel = formatSalaryLabel(posting.salaryMin, posting.salaryMax, posting.currency);
  return (
    <div
      className={cn(CARD_BASE_CLS, 'min-h-18', posting.isPromoted && 'border-data/25 bg-data/5')}
    >
      <PostingCardBody posting={posting} salaryLabel={salaryLabel} />
    </div>
  );
}

/** Draggable card representing an available job posting in the search panel. */
export function PostingCard({ posting }: PostingCardProps) {
  const dragData: DragItemType = { type: 'posting', postingId: posting.id, posting };
  const selectPosting = useBoardStore(s => s.selectPosting);
  const openAuthPrompt = useBoardStore(s => s.openAuthPrompt);
  const { isAuthenticated } = useAuth();
  const reduceMotion = useReducedMotion();

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `posting-${posting.id}`,
    data: dragData,
  });

  const salaryLabel = formatSalaryLabel(posting.salaryMin, posting.salaryMax, posting.currency);

  function handleClick() {
    if (isDragging) return;
    if (isAuthenticated) {
      selectPosting(posting.id);
    } else {
      openAuthPrompt();
    }
  }

  return (
    <motion.div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={handleClick}
      whileHover={isDragging || reduceMotion ? {} : { y: -4 }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      className={cn(
        CARD_BASE_CLS,
        'group shrink-0 cursor-grab',
        CARD_HOVER_CLS,
        'active:cursor-grabbing',
        FOCUS_RING_CLS,
        posting.isPromoted && 'border-data/25 bg-data/5 hover:bg-data/10',
        isDragging && 'opacity-40',
      )}
    >
      {posting.isPromoted && (
        <span className="font-display bg-data/10 text-data absolute top-2 right-2 rounded-full px-1.5 py-0.5 text-xs font-medium tracking-wide">
          Promoted
        </span>
      )}
      <PostingCardBody
        posting={posting}
        salaryLabel={salaryLabel}
        titleClassName={posting.isPromoted ? 'pr-20' : undefined}
      />
    </motion.div>
  );
}
