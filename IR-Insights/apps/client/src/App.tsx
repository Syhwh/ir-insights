import { Activity, Building2, Percent, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatCard } from '@/components/dashboard/stat-card';
import { OwnershipTrendChart } from '@/components/dashboard/ownership-trend-chart';
import { useHealth } from '@/features/health/use-health';

/**
 * Scaffold dashboard shell. Demonstrates the wiring — component library,
 * charts, TanStack Query + axios hitting the API, shared types — with
 * placeholder content. Replace panels with real subsystems (activity feed,
 * concentration analytics) as they're built.
 */
export default function App() {
  const health = useHealth();

  const apiState = health.isPending
    ? { label: 'Connecting…', dot: 'bg-amber-500' }
    : health.isError
      ? { label: 'API unreachable', dot: 'bg-red-500' }
      : { label: `API ${health.data.status} · v${health.data.version}`, dot: 'bg-emerald-500' };

  return (
    <div className="min-h-full">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <Building2 className="size-5" />
            <span className="font-semibold">IR Insights</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-muted-foreground flex items-center gap-2 text-xs">
              <span className={`size-2 rounded-full ${apiState.dot}`} />
              {apiState.label}
            </span>
            <Button variant="outline" size="sm">
              Sign in
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm">
            Scaffold shell with placeholder data. Not wired to real domain endpoints yet.
          </p>
        </div>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Holders" value="158" delta="+2.1% MoM" trend="up" icon={<Users className="size-4" />} />
          <StatCard label="Top-10 Concentration" value="42.3%" delta="−0.8pt" trend="down" icon={<Percent className="size-4" />} />
          <StatCard label="Activity Events (24h)" value="—" delta="live feed pending" trend="flat" icon={<Activity className="size-4" />} />
          <StatCard label="Tracked Investors" value="—" delta="ingestion pending" trend="flat" icon={<Building2 className="size-4" />} />
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <OwnershipTrendChart />
          <OwnershipTrendChart />
        </section>
      </main>
    </div>
  );
}
