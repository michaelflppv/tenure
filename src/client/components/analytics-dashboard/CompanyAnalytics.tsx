import { useState } from 'react';
import {
  useCompanyKpi,
  useCompanyFunnel,
  usePostingPerformance,
  useApplicationTrend,
  useGeographicDemand,
  useCategoryDemand,
} from '@/hooks/useAnalytics';
import KpiCard from '@/components/KpiCard';
import StageFunnel from '@/components/StageFunnel';
import PostingPerformanceTable from './PostingPerformanceTable';
import ApplicationTrendChart from '@/components/ApplicationTrendChart';
import PeriodToggle, { type Period } from '@/components/PeriodToggle';
import { Skeleton } from '@/components/ui/skeleton';
import GeographicCard from './GeographicCard';
import CategoryCard from './CategoryCard';

interface CompanyAnalyticsProps {
  companyId: string;
}

export default function CompanyAnalytics({ companyId }: CompanyAnalyticsProps) {
  const [period, setPeriod] = useState<Period>('30d');

  const { data: kpi, isLoading: kpiLoading } = useCompanyKpi(companyId, period);
  const { data: funnel, isLoading: funnelLoading } = useCompanyFunnel(companyId, period);
  const { data: postings, isLoading: postingsLoading } = usePostingPerformance(companyId, period);
  const { data: trend, isLoading: trendLoading } = useApplicationTrend(companyId, period);
  const { data: geoDemand, isLoading: geoDemandLoading } = useGeographicDemand(companyId, period);
  const { data: catDemand, isLoading: catDemandLoading } = useCategoryDemand(companyId, period);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-display text-smoke text-xs tracking-widest uppercase">
            Market analytics
          </p>
          <h2 className="text-ink font-serif text-2xl">Candidate demand overview</h2>
        </div>
        <PeriodToggle value={period} onChange={setPeriod} />
      </div>

      {/* KPI bar */}
      {kpiLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : kpi ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <KpiCard
            label="Tracked candidates"
            value={kpi.totalTracked.toLocaleString()}
            accent="blue"
            tooltip="Total number of applications at the 'Saved' stage or beyond."
          />
          <KpiCard
            label="Total views"
            value={kpi.totalViews.toLocaleString()}
            accent="gray"
            tooltip="Total number of posting views."
          />
          <KpiCard
            label="View to track"
            value={`${kpi.viewToTrack}%`}
            accent="green"
            tooltip="The percentage of views that resulted in a candidate tracking the job ('Saved' stage or beyond)."
          />
          <KpiCard
            label="View to apply"
            value={`${kpi.viewToApply}%`}
            accent="green"
            tooltip="The percentage of views that resulted in a candidate officially submitting an application ('Applied' stage or beyond)."
          />
          <KpiCard
            label="Median days to apply"
            value={`${kpi.medianDaysToApply}d`}
            accent="gray"
            tooltip="The median number of days from a posting's creation to when an application is submitted."
          />
        </div>
      ) : null}

      {/* Funnel and geographic demand */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(20rem,1fr)]">
        {funnelLoading ? (
          <Skeleton className="h-64" />
        ) : funnel ? (
          <StageFunnel data={funnel} />
        ) : null}

        {geoDemandLoading ? (
          <Skeleton className="h-64" />
        ) : geoDemand ? (
          <GeographicCard items={geoDemand} />
        ) : null}
      </div>

      {/* Application trend and category demand */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(20rem,1fr)]">
        {trendLoading ? (
          <Skeleton className="h-96" />
        ) : trend ? (
          <ApplicationTrendChart data={trend} period={period} />
        ) : null}

        {catDemandLoading ? (
          <Skeleton className="h-96" />
        ) : catDemand ? (
          <CategoryCard items={catDemand} />
        ) : null}
      </div>

      {/* Posting performance table */}
      {postingsLoading ? (
        <Skeleton className="h-48" />
      ) : postings ? (
        <PostingPerformanceTable companyId={companyId} period={period} data={postings} />
      ) : null}
    </div>
  );
}
