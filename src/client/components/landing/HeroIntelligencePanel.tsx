/**
 * @fileoverview Static company-analytics dashboard preview for the landing hero.
 */

import { useState } from 'react';
import KpiCard from '@/components/KpiCard';
import StageFunnel from '@/components/StageFunnel';
import ApplicationTrendChart from '@/components/ApplicationTrendChart';
import PeriodToggle, { type Period } from '@/components/PeriodToggle';
import type { CompanyFunnelData, TrendPoint } from '@/api/analytics';

/** Demo application-trend series (last six months), typed as the real API shape. */
const TREND_DATA: TrendPoint[] = [
  { date: '2026-01', count: 62 },
  { date: '2026-02', count: 88 },
  { date: '2026-03', count: 79 },
  { date: '2026-04', count: 134 },
  { date: '2026-05', count: 167 },
  { date: '2026-06', count: 248 },
];

/** Demo candidate funnel, typed as the real CompanyFunnelData shape. */
const FUNNEL_DATA: CompanyFunnelData = {
  saved: 312,
  applied: 248,
  interview: 41,
  offer: 12,
  trackToApply: 79,
  applyToInterview: 17,
  interviewToOffer: 29,
};

/**
 * Static company-analytics preview for the landing hero.
 *
 * @returns The static dashboard preview element.
 */
export function HeroIntelligencePanel() {
  const [period, setPeriod] = useState<Period>('12m');

  return (
    <div className="border-border bg-paper w-full max-w-5xl border p-6">
      <div className="flex flex-col gap-6">
        {/* Header — matches the real analytics dashboard. */}
        <div className="flex items-center justify-between">
          <div>
            <p className="font-display text-smoke text-xs tracking-widest uppercase">
              Market analytics
            </p>
            <h2 className="text-ink font-serif text-2xl">Candidate demand overview</h2>
          </div>
          <PeriodToggle value={period} onChange={setPeriod} />
        </div>

        {/* KPI bar — the same five cards as the company dashboard. */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <KpiCard label="Tracked candidates" value="312" accent="blue" />
          <KpiCard label="Total views" value="1,840" accent="gray" />
          <KpiCard label="View to track" value="17%" accent="green" />
          <KpiCard label="View to apply" value="13%" accent="green" />
          <KpiCard label="Median days to apply" value="4d" accent="gray" />
        </div>

        {/* Funnel + trend, stacked as on the real dashboard. */}
        <StageFunnel data={FUNNEL_DATA} />
        <ApplicationTrendChart data={TREND_DATA} period={period} />
      </div>
    </div>
  );
}
