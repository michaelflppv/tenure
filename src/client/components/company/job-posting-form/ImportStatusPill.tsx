import { cn } from '@/lib/utils';

export function ImportStatusPill({ status }: { status?: 'parsed' | 'missing' }) {
  if (!status) return null;

  return (
    <span
      className={cn(
        "ml-2 text-[10px] tracking-widest uppercase px-1.5 py-0.5 rounded-full font-medium border",
        status === 'parsed'
          ? "bg-blue-50 text-blue-700 border-blue-200"
          : "bg-orange-50 text-orange-700 border-orange-200"
      )}
    >
      {status === 'parsed' ? 'Parsed' : 'Missing'}
    </span>
  );
}
