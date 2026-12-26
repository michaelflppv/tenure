/**
 * @fileoverview Label derivation and count aggregation for the company
 * demand analytics endpoints (geographic and category breakdowns).
 */

import { WorkArrangement } from '../types/enums.js';

/** Returns a location display label ('Remote', city/country/label, or 'Unknown'). */
export function getLocationDemandLabel(location: unknown, workArrangement?: WorkArrangement): string {
  if (workArrangement === WorkArrangement.Remote) return WorkArrangement.Remote;

  if (typeof location === 'string') {
    return location.trim() || 'Unknown';
  }

  if (location && typeof location === 'object') {
    const loc = location as { city?: unknown; country?: unknown; label?: unknown };
    const city = typeof loc.city === 'string' ? loc.city.trim() : '';
    const country = typeof loc.country === 'string' ? loc.country.trim() : '';
    const label = typeof loc.label === 'string' ? loc.label.trim() : '';
    return city || country || label || 'Unknown';
  }

  return 'Unknown';
}

/** 
 * Counts each label's occurrences and its percentage of the total (one decimal place), 
 * sorted by count desc, then label asc; rate is 0 for empty input. 
 * */
export function buildDemandItems(labels: string[]): { label: string; count: number; rate: number }[] {
  const total = labels.length;

  const counts = new Map<string, number>();
  for (const label of labels) {
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .filter(([, count]) => count > 0)
    .map(([label, count]) => ({
      label,
      count,
      rate: total > 0 ? Math.round((count / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}
