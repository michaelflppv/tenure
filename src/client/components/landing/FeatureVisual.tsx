/** @fileoverview Framed, crossfading product mock for one Tenure landing feature story. */

import { type ComponentType, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { EASING_SMOOTH } from '@/components/landing/types.ts';
import type { FeatureStory } from '@/components/landing/types';
import { KanbanBoardMock } from '@/components/landing/feature-mocks/KanbanBoardMock';
import { JobComparisonMock } from '@/components/landing/feature-mocks/JobComparisonMock';
import { AiDigestMock } from '@/components/landing/feature-mocks/AiDigestMock';
import { JobPostingMock } from '@/components/landing/feature-mocks/JobPostingMock';
import { ApplicationsPipelineMock } from '@/components/landing/feature-mocks/ApplicationsPipelineMock';
import { AnalyticsMock } from '@/components/landing/feature-mocks/AnalyticsMock';

/**
 * Story-id to live product mock. Each mock is a static, prop-free component that
 * redraws a slice of the real Tenure UI.
 */
const STORY_MOCKS: Record<string, ComponentType> = {
  kanban: KanbanBoardMock,
  comparison: JobComparisonMock,
  digest: AiDigestMock,
  postings: JobPostingMock,
  pipeline: ApplicationsPipelineMock,
  analytics: AnalyticsMock,
};

/**
 * Frame wrapping a feature mock.
 *
 * @param props - Frame props.
 * @param props.children - The product mock rendered inside the frame.
 * @returns The framed feature visual element.
 */
function FeatureFrame({
  children,
  heightClass = 'h-[480px]',
}: {
  children: ReactNode;
  heightClass?: string;
}) {
  return (
    <div className={`bg-background border-border w-full overflow-hidden border ${heightClass}`}>
      {children}
    </div>
  );
}

/**
 * Framed product mock that crossfades when the audience tab swaps its story.
 *
 * @param props - Visual props.
 * @param props.story - Feature story whose mock is rendered.
 * @param props.reduced - Whether prefers-reduced-motion suppresses transforms.
 * @returns The framed, crossfading feature mock.
 */
export function FeatureVisual({ story, reduced }: { story: FeatureStory; reduced: boolean }) {
  const Mock = STORY_MOCKS[story.id];
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={story.id}
        className="w-full"
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.99, filter: 'blur(4px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        exit={
          reduced
            ? { opacity: 0, transition: { duration: 0.2 } }
            : {
                opacity: 0,
                scale: 0.99,
                filter: 'blur(4px)',
                transition: { duration: 0.3, ease: EASING_SMOOTH },
              }
        }
        transition={{ duration: 0.45, ease: EASING_SMOOTH }}
      >
        <FeatureFrame heightClass={story.id === 'analytics' ? 'h-[350px]' : 'h-[480px]'}>
          <Mock />
        </FeatureFrame>
      </motion.div>
    </AnimatePresence>
  );
}
