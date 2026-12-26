/**
 * @fileoverview Reusable horizontal stage progress indicator for application pipelines.
 */

import { cn } from '@/lib/utils';
import { formatDate } from '@/utils/formatDate';

interface ApplicationStageTrackerProps {
  /** Current stage string — matched against stages[] by index. */
  stage: string;
  /** ISO date string shown below the active stage dot. */
  stageDate: string;
  /** Ordered list of stage names to display left-to-right. */
  stages: readonly string[];
}

export default function ApplicationStageTracker({
  stage,
  stageDate,
  stages,
}: ApplicationStageTrackerProps) {
  const activeIndex = stages.indexOf(stage);

  return (
    <div className="flex shrink-0 items-start gap-0">
      {stages.map((s, i) => {
        const isActive = i === activeIndex;
        const isPast = i < activeIndex;
        return (
          <div key={s} className="flex items-center">
            <div className="flex w-24 flex-col items-center gap-1">
              <div className="relative flex w-full items-center">
                {i > 0 && (
                  <div
                    className={cn(
                      'absolute top-1/2 left-0 h-px w-1/2 -translate-y-1/2',
                      isPast || isActive ? 'bg-data' : 'bg-border',
                    )}
                  />
                )}
                {i < stages.length - 1 && (
                  <div
                    className={cn(
                      'absolute top-1/2 right-0 h-px w-1/2 -translate-y-1/2',
                      isPast ? 'bg-data' : 'bg-border',
                    )}
                  />
                )}
                <div className="relative mx-auto">
                  <div
                    className={cn(
                      'flex h-4 w-4 items-center justify-center rounded-full',
                      isActive
                        ? 'bg-data ring-data/20 ring-4'
                        : isPast
                          ? 'bg-data/70'
                          : 'bg-border',
                    )}
                  >
                    {isPast && (
                      <span className="text-[9px] leading-none font-bold text-white">✓</span>
                    )}
                  </div>
                </div>
              </div>
              <p
                className={cn(
                  'font-display text-center text-xs font-medium',
                  isActive ? 'text-data' : isPast ? 'text-smoke' : 'text-smoke/60',
                )}
              >
                {s}
              </p>
              <p className="text-smoke text-center text-[10px]">
                {isActive ? formatDate(stageDate, { year: false }) : isPast ? 'Done' : '—'}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
