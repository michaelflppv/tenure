/**
 * @fileoverview Draggable Kanban card representing a single Application in a stage column.
 */

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion, useReducedMotion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '@/lib/utils.ts';
import { useBoardStore } from '@/store/boardStore.ts';
import { useAuth } from '@/hooks/useAuth.ts';
import { formatSalaryLabel } from '@/components/kanban/utils';
import { formatLocation } from '@/utils/formatLocation';
import { type Application } from '@/models/application';
import {
  TERMINAL_STAGE_META,
  isTerminalStage,
  EASING_STANDARD,
  CARD_BASE_CLS,
  CARD_HOVER_CLS,
  CARD_TITLE_CLS,
  CARD_SUBTITLE_CLS,
  CARD_SPEC_CLS,
  CARD_SALARY_CLS,
  type DragItemType,
} from '@/components/kanban/types';
import { CONTRACT_TYPE_LABELS, WORK_ARRANGEMENT_LABELS } from '@/models/jobPosting';

interface KanbanCardProps {
  application: Application;
}

export function KanbanCard({ application }: KanbanCardProps) {
  const selectApplication = useBoardStore(s => s.selectApplication);
  const openAuthPrompt = useBoardStore(s => s.openAuthPrompt);
  const { isAuthenticated } = useAuth();
  const reduceMotion = useReducedMotion();

  const salaryLabel = formatSalaryLabel(
    application.salaryMin,
    application.salaryMax,
    application.currency,
  );

  const dragData: DragItemType = {
    type: 'application',
    applicationId: application.id,
    fromStage: application.applicantStage,
  };

  const { attributes, listeners, setNodeRef, transform, isDragging } = useSortable({
    id: application.id,
    data: dragData,
  });

  const terminalMeta = isTerminalStage(application.applicantStage)
    ? TERMINAL_STAGE_META[application.applicantStage]
    : null;
  const isTerminal = terminalMeta !== null;
  const hasBadge = isTerminal || application.hasAppointment;
  const specItems = [
    formatLocation(application.location),
    application.contractType ? CONTRACT_TYPE_LABELS[application.contractType] : null,
    application.workArrangement ? WORK_ARRANGEMENT_LABELS[application.workArrangement] : null,
  ].filter(Boolean) as string[];

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform) }}
      className={cn('cursor-grab rounded-lg active:cursor-grabbing', FOCUS_RING_CLS)}
      aria-label={`${application.jobTitle} at ${application.companyName}`}
      {...attributes}
      {...listeners}
    >
      <motion.div
        variants={{
          hidden: { opacity: 0, y: reduceMotion ? 0 : 8 },
          visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASING_STANDARD } },
        }}
        whileHover={isDragging || reduceMotion ? {} : { y: -4 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        onClick={() => {
          if (!isAuthenticated) {
            openAuthPrompt();
            return;
          }
          selectApplication(application.id);
        }}
        className={cn(
          CARD_BASE_CLS,
          'min-h-18',
          CARD_HOVER_CLS,
          isDragging ? 'opacity-40' : 'opacity-100',
        )}
      >
        <p className={cn(CARD_TITLE_CLS, hasBadge && 'pr-20')}>{application.jobTitle}</p>
        <p className={CARD_SUBTITLE_CLS}>{application.companyName}</p>

        {specItems.length > 0 && <p className={CARD_SPEC_CLS}>{specItems.join(' · ')}</p>}

        {salaryLabel && <p className={CARD_SALARY_CLS}>{salaryLabel}</p>}

        {terminalMeta && (
          <span
            className={cn(
              'font-display absolute top-2 right-2 rounded-full px-1.5 py-0.5 text-xs font-medium tracking-wide uppercase',
              terminalMeta.colorClass,
            )}
          >
            {terminalMeta.label}
          </span>
        )}

        {!isTerminal && application.hasAppointment && (
          <span className="font-display bg-data/10 text-data absolute top-2 right-2 rounded-full px-1.5 py-0.5 text-xs font-medium tracking-wide uppercase">
            Interview
          </span>
        )}
      </motion.div>
    </div>
  );
}
