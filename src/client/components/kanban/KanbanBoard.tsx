import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { useBoardStore } from '@/store/boardStore.ts';
import { useAuth } from '@/hooks/useAuth.ts';
import { useKanbanBoard } from '@/components/kanban/hooks/useKanbanBoard';
import { useUpdateApplicationStageMutation } from '@/components/kanban/hooks/useUpdateApplicationStageMutation';
import { useCreateApplicationMutation } from '@/components/kanban/hooks/useCreateApplicationMutation';
import { useDeleteApplicationMutation } from '@/components/kanban/hooks/useDeleteApplicationMutation';
import { KanbanColumn } from '@/components/kanban/KanbanColumn';
import { KanbanCard } from '@/components/kanban/KanbanCard';
import { PostingDragCard } from '@/components/kanban/PostingCard';
import { JobSearchPanel } from '@/components/kanban/JobSearchPanel';
import { ApplicationDetailPanel } from '@/components/kanban/ApplicationDetailPanel';
import { PostingDetailPanel } from '@/components/kanban/PostingDetailPanel';
import { TrashDropZone } from '@/components/kanban/TrashDropZone';
import { ConfirmDeleteDialog } from '@/components/kanban/ConfirmDeleteDialog';
import { ApplicationStage, type Application } from '@/models/application';
import type { PublicJobPosting as JobPosting } from '@/models/jobPosting';
import { BOARD_COLUMNS, type DragItemType } from '@/components/kanban/types';

/** Full Kanban board. */
export function KanbanBoard() {
  const reduceMotion = useReducedMotion();
  const { isLoading, isError } = useKanbanBoard();
  const cards = useBoardStore(s => s.cards);
  const openAuthPrompt = useBoardStore(s => s.openAuthPrompt);
  const optimisticCreateFromPosting = useBoardStore(s => s.optimisticCreateFromPosting);
  const { isAuthenticated } = useAuth();
  const stageMutation = useUpdateApplicationStageMutation();
  const createMutation = useCreateApplicationMutation();
  const deleteMutation = useDeleteApplicationMutation();
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [trashConfirmOpen, setTrashConfirmOpen] = useState(false);

  const [activeApplication, setActiveApplication] = useState<Application | null>(null);
  const [activePosting, setActivePosting] = useState<JobPosting | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      // Require a 5px movement before starting a drag to avoid accidental drags on click.
      activationConstraint: { distance: 5 },
    }),
  );

  function handleDragStart(event: DragStartEvent) {
    const data = event.active.data.current as DragItemType | undefined;
    if (!data) return;

    if (data.type === 'application') {
      const allCards = BOARD_COLUMNS.flatMap(({ stage }) => cards[stage]);
      const card = allCards.find(a => a.id === data.applicationId) ?? null;
      setActiveApplication(card);
    } else if (data.type === 'posting') {
      setActivePosting(data.posting);
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveApplication(null);
    setActivePosting(null);

    const { active, over } = event;
    if (!over) return;

    const dragData = active.data.current as DragItemType | undefined;
    if (!dragData) return;

    if (over?.id === 'trash') {
      if (dragData.type === 'application') {
        if (!isAuthenticated) {
          openAuthPrompt();
          return;
        }
        if (localStorage.getItem('tenure:confirm-delete-trash') === 'true') {
          deleteMutation.mutate(dragData.applicationId);
        } else {
          setPendingDeleteId(dragData.applicationId);
          setTrashConfirmOpen(true);
        }
      }
      return; // always return — postings cannot be trashed
    }

    let targetStage = over.id as ApplicationStage;
    if (!Object.values(ApplicationStage).includes(targetStage)) {
      for (const { stage } of BOARD_COLUMNS) {
        if (cards[stage].some(c => c.id === over.id)) {
          targetStage = stage;
          break;
        }
      }
    }

    if (!Object.values(ApplicationStage).includes(targetStage)) return;

    if (dragData.type === 'application') {
      // Guests cannot rearrange application cards — show auth prompt.
      if (!isAuthenticated) {
        openAuthPrompt();
        return;
      }
      if (dragData.fromStage === targetStage) return;
      stageMutation.mutate({
        id: dragData.applicationId,
        toStage: targetStage,
        fromStage: dragData.fromStage,
      });
    } else if (dragData.type === 'posting') {
      if (!isAuthenticated) {
        // Guest demo mode: add the card to the board visually but do not persist it.
        optimisticCreateFromPosting(
          `guest-demo-${crypto.randomUUID()}`,
          dragData.posting,
          targetStage,
        );
        return;
      }
      createMutation.mutate({
        postingId: dragData.postingId,
        applicantStage: targetStage,
        posting: dragData.posting,
      });
    }
  }

  if (isError) {
    return (
      <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
        Failed to load applications. Please refresh.
      </div>
    );
  }

  return (
    <>
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          <JobSearchPanel />

          <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
            <motion.div
              className="flex min-h-0 flex-1 gap-5 overflow-x-auto p-4 pb-2"
              initial={reduceMotion ? false : 'hidden'}
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
            >
              {isLoading
                ? BOARD_COLUMNS.map(({ stage, label }) => (
                    <KanbanColumn key={stage} stage={stage} label={label} applications={[]} />
                  ))
                : BOARD_COLUMNS.map(({ stage, label }) => (
                    <KanbanColumn
                      key={stage}
                      stage={stage}
                      label={label}
                      applications={cards[stage]}
                    />
                  ))}
            </motion.div>

            <div className="border-border flex h-14 shrink-0 items-center border-t px-4">
              <TrashDropZone isDragging={activeApplication !== null} />
            </div>
          </div>

          <ApplicationDetailPanel />
          <PostingDetailPanel />
        </div>

        <DragOverlay dropAnimation={activePosting ? null : undefined}>
          {activeApplication && (
            <div className="rotate-1 opacity-90">
              <KanbanCard application={activeApplication} />
            </div>
          )}
          {activePosting && (
            <div className="rotate-1 opacity-90">
              <PostingDragCard posting={activePosting} />
            </div>
          )}
        </DragOverlay>
      </DndContext>

      <ConfirmDeleteDialog
        isOpen={trashConfirmOpen}
        onConfirm={() => {
          setTrashConfirmOpen(false);
          if (pendingDeleteId) deleteMutation.mutate(pendingDeleteId);
          setPendingDeleteId(null);
        }}
        onCancel={() => {
          setTrashConfirmOpen(false);
          setPendingDeleteId(null);
        }}
        localStorageKey="tenure:confirm-delete-trash"
      />
    </>
  );
}
