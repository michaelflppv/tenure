import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Charcoal focus ring applied to every interactive element across the app. */
export const FOCUS_RING_CLS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181b] focus-visible:ring-offset-2';

// Avatar colour helper
const SOURCE_COLORS = [
  'bg-blue-100 text-blue-600',
  'bg-violet-100 text-violet-600',
  'bg-amber-100 text-amber-600',
  'bg-emerald-100 text-emerald-600',
  'bg-rose-100 text-rose-600',
  'bg-sky-100 text-sky-600',
];

export function getAvatarColor(name: string): string {
  const code = (name || '').charCodeAt(0) || 0;
  return SOURCE_COLORS[code % SOURCE_COLORS.length];
}
