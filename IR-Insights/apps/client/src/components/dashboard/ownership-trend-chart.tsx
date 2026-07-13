import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

// PLACEHOLDER data — proves the Recharts wiring renders. Replace with the real
// shareholder-concentration series from the analytics endpoint (Subsystem 4).
const placeholderData = [
  { month: 'Jan', holders: 120 },
  { month: 'Feb', holders: 132 },
  { month: 'Mar', holders: 128 },
  { month: 'Apr', holders: 145 },
  { month: 'May', holders: 160 },
  { month: 'Jun', holders: 158 },
];

/** Example dashboard chart wiring the Recharts library. */
export function OwnershipTrendChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Institutional Holders</CardTitle>
        <CardDescription>Placeholder series — wire to analytics endpoint</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={placeholderData} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
              <defs>
                <linearGradient id="holders" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-chart-1)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  background: 'var(--color-popover)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="holders"
                stroke="var(--color-chart-1)"
                fill="url(#holders)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
