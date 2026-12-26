import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils.ts';
import { KanbanCard } from '@/components/kanban/KanbanCard';
import { EASING_STANDARD, COLUMN_SURFACE } from '@/components/kanban/types';
import type { Application, ApplicationStage } from '@/models/application';

interface KanbanColumnProps {
  stage: ApplicationStage;
  label: string;
  applications: Application[];
}

/** Stagger orchestration for the card list; static, so it lives at module scope. */
const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05, delayChildren: 0.05 } },
};

/** A droppable stage column that renders application cards in a scrollable list. */
export function KanbanColumn({ stage, label, applications }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const reduceMotion = useReducedMotion();

  const columnVariants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 12 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASING_STANDARD } },
  };

  return (
    <motion.div className="flex min-w-55 flex-1 flex-col gap-0" variants={columnVariants}>
      <div className="border-border flex items-center justify-between border-b px-3 pt-1 pb-2.5">
        <h2 className="font-display text-xs font-semibold tracking-widest text-[#121212] uppercase">
          {label}
        </h2>
        {applications.length > 0 && (
          <span className="font-display border-border rounded-full border px-2 py-0.5 text-xs font-medium text-[#616161] tabular-nums">
            {applications.length}
          </span>
        )}
      </div>

      <div
        ref={setNodeRef}
        className={cn(
          'mt-2 flex flex-1 flex-col overflow-y-auto rounded-lg border p-2 transition-colors duration-150',
          'min-h-30',
          isOver
            ? 'border-[#18181b]/25 bg-[#18181b]/[0.04] ring-2 ring-[#18181b]/15'
            : 'border-border',
        )}
        style={isOver ? undefined : { backgroundColor: COLUMN_SURFACE }}
      >
        <motion.div className="flex flex-1 flex-col gap-2" variants={listVariants}>
          <SortableContext
            items={applications.map(a => a.id)}
            strategy={verticalListSortingStrategy}
          >
            {applications.map(app => (
              <KanbanCard key={app.id} application={app} />
            ))}
          </SortableContext>

          {applications.length === 0 && (
            <div className="font-display flex flex-1 items-center justify-center py-8 text-xs tracking-wide text-[#616161]">
              Drag a job here
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
