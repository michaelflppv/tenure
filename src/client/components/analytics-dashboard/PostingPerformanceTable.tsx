import { useState } from 'react';
import type { PostingPerformanceItem } from '@/api/analytics';
import { usePostingDrillDown } from '@/hooks/useAnalytics';
import PostingDrillDown from './PostingDrillDown';
import { Skeleton } from '@/components/ui/skeleton';
import InfoTooltip from '@/components/InfoTooltip';

interface PostingPerformanceTableProps {
  companyId: string;
  period: string;
  data: PostingPerformanceItem[];
}

function RateCell({ value }: { value: number }) {
  // Strong conversion is a positive signal; moderate/weak stay neutral (low ≠ error).
  const color = value >= 15 ? 'text-positive' : value >= 8 ? 'text-ink' : 'text-smoke';
  return <span className={`font-medium tabular-nums ${color}`}>{value}%</span>;
}

function DrillDownRow({
  companyId,
  postingId,
  period,
  colSpan,
}: {
  companyId: string;
  postingId: string;
  period: string;
  colSpan: number;
}) {
  const { data, isLoading } = usePostingDrillDown(companyId, postingId, period);

  return (
    <tr>
      <td colSpan={colSpan} className="border-border border-b p-0">
        {isLoading ? (
          <div className="bg-sand flex gap-6 px-6 py-5">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-40 flex-1" />
            ))}
          </div>
        ) : data ? (
          <PostingDrillDown data={data} period={period} />
        ) : null}
      </td>
    </tr>
  );
}

export default function PostingPerformanceTable({
  companyId,
  period,
  data,
}: PostingPerformanceTableProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (data.length === 0) {
    return <p className="text-smoke text-sm">No posting data available.</p>;
  }

  const COLS = 7;

  return (
    <div className="border-border bg-paper overflow-hidden rounded-lg border">
      <div className="border-border border-b px-6 py-4">
        <h3 className="font-display text-smoke text-sm font-semibold tracking-widest uppercase">
          Active posting performance
        </h3>
        <p className="text-smoke mt-0.5 text-xs">Click a row to see per-posting drill-down</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="font-display border-border text-smoke border-b text-left text-xs tracking-widest uppercase">
              <th className="px-6 py-3">Posting</th>
              <th className="px-4 py-3 text-right">
                  <span>Views</span>
              </th>
              <th className="px-4 py-3 text-right">
                <InfoTooltip content="Candidates who at least saved the posting (or beyond)">
                  <span>Tracked</span>
                </InfoTooltip>
              </th>
              <th className="px-4 py-3 text-right">Applied</th>
              <th className="px-4 py-3 text-right">
                  <span>View to track</span>
              </th>
              <th className="px-4 py-3 text-right">
                <InfoTooltip content="Conversion from viewing to applying (or beyond)">
                  <span>View to apply</span>
                </InfoTooltip>
              </th>
              <th className="px-4 py-3 text-right">
                <InfoTooltip content="The average number of days from this specific posting's creation to when an application is submitted.">
                  <span>Avg. days to apply</span>
                </InfoTooltip>
              </th>
            </tr>
          </thead>
          <tbody>
            {data.flatMap(item => {
              const isSelected = item.postingId === selectedId;
              const rows = [
                <tr
                  key={item.postingId}
                  onClick={() => setSelectedId(isSelected ? null : item.postingId)}
                  className={`border-border cursor-pointer border-b transition-colors ${
                    isSelected ? 'bg-sand' : 'hover:bg-sand/50'
                  }`}
                >
                  <td className="text-ink px-6 py-3 font-medium">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs transition-transform duration-200 ${isSelected ? 'rotate-90' : ''}`}
                      >
                        ›
                      </span>
                      <span className="max-w-44 truncate">{item.title}</span>
                    </div>
                  </td>
                  <td className="text-ink px-4 py-3 text-right tabular-nums">
                    {item.views.toLocaleString()}
                  </td>
                  <td className="text-ink px-4 py-3 text-right tabular-nums">{item.tracked}</td>
                  <td className="text-ink px-4 py-3 text-right tabular-nums">{item.applied}</td>
                  <td className="px-4 py-3 text-right">
                    <RateCell value={item.viewToTrack} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <RateCell value={item.viewToApply} />
                  </td>
                  <td className="text-ink px-4 py-3 text-right tabular-nums">
                    {item.avgDaysToApply}d
                  </td>
                </tr>,
              ];
              if (isSelected) {
                rows.push(
                  <DrillDownRow
                    key={`${item.postingId}-drill`}
                    companyId={companyId}
                    postingId={item.postingId}
                    period={period}
                    colSpan={COLS}
                  />,
                );
              }
              return rows;
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
