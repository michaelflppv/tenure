/** @fileoverview Shared text primitives (section/card headings, skeletons) for the detail panels. */

import { type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { SECTION_LABEL_CLS } from '@/components/kanban/types';

export function SectionLabel({ children }: { children: ReactNode }) {
  return <h2 className={cn(SECTION_LABEL_CLS, 'mb-3')}>{children}</h2>;
}

export function CardHeading({ children }: { children: ReactNode }) {
  return <h3 className="font-display mb-4 text-base font-semibold text-[#121212]">{children}</h3>;
}

export function TextSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={cn('h-3', i === lines - 1 && 'w-2/3')} />
      ))}
    </div>
  );
}
