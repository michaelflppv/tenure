import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { TrendPoint } from '../api/analytics';
import { formatDate, formatMonth } from '../utils/formatDate';

interface ApplicationTrendChartProps {
  data: TrendPoint[];
  period: string;
}

function formatXLabel(date: string, period: string): string {
  if (period === '12m') {
    // "2026-05" → "May"
    const [year, month] = date.split('-');
    return formatMonth(new Date(Number(year), Number(month) - 1));
  }
  // "2026-05-15" → "May 15"
  return formatDate(date, { year: false });
}

export default function ApplicationTrendChart({ data, period }: ApplicationTrendChartProps) {
  // For 90d show every 7th label to avoid clutter
  const tickInterval = period === '90d' ? 6 : period === '30d' ? 4 : 0;

  return (
    <div className="border-border bg-paper flex h-full flex-col rounded-lg border p-6">
      <h3 className="font-display text-smoke mb-5 text-sm font-semibold tracking-widest uppercase">
        Application activity
      </h3>
      <div className="min-h-[200px] flex-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B71CA" stopOpacity={0.12} />
                <stop offset="95%" stopColor="#3B71CA" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f1f0" />
            <XAxis
              dataKey="date"
              tickFormatter={d => formatXLabel(d, period)}
              interval={tickInterval}
              tick={{ fontSize: 11, fill: '#616161' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: '#616161' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={value => [value as number, 'Applications']}
              labelFormatter={d => formatXLabel(d, period)}
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e8e8e6' }}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#3B71CA"
              strokeWidth={2}
              fill="url(#trendGradient)"
              dot={false}
              activeDot={{ r: 4, fill: '#3B71CA' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
