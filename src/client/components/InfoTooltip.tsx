import * as React from 'react';
import { Info } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface InfoTooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export default function InfoTooltip({ content, children, className }: InfoTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        delay={200}
        render={
          <span className={cn('group inline-flex items-center gap-1.5 cursor-default', className)}>
            {children}
            <Info className="h-3 w-3 text-smoke/50 shrink-0 transition-colors group-hover:text-smoke" />
          </span>
        }
      />
      <TooltipContent className="max-w-[250px]">
        {content}
      </TooltipContent>
    </Tooltip>
  );
}
