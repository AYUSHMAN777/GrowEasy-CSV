import {
  CheckCircle2,
  Clock,
  Percent,
  SkipForward,
  Users,
  type LucideIcon,
} from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { formatProcessingTime } from '@/lib/api/import';
import { formatSuccessRate } from '@/lib/crm-stats';
import { cn } from '@/lib/utils';
import type { ImportResult } from '@/types/import';

type CrmStatCardsProps = {
  result: ImportResult;
};

type StatCard = {
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  accentClassName: string;
};

export function CrmStatCards({ result }: CrmStatCardsProps) {
  const stats: StatCard[] = [
    {
      label: 'Total Records',
      value: result.totalRecords.toLocaleString(),
      icon: Users,
      iconClassName: 'text-primary',
      accentClassName: 'from-primary/10 to-transparent',
    },
    {
      label: 'Imported',
      value: result.imported.toLocaleString(),
      icon: CheckCircle2,
      iconClassName: 'text-emerald-500',
      accentClassName: 'from-emerald-500/10 to-transparent',
    },
    {
      label: 'Skipped',
      value: result.skipped.toLocaleString(),
      icon: SkipForward,
      iconClassName: 'text-amber-500',
      accentClassName: 'from-amber-500/10 to-transparent',
    },
    {
      label: 'Success Rate',
      value: formatSuccessRate(result.imported, result.totalRecords),
      icon: Percent,
      iconClassName: 'text-sky-500',
      accentClassName: 'from-sky-500/10 to-transparent',
    },
    {
      label: 'Processing Time',
      value: formatProcessingTime(result.processingTimeMs),
      icon: Clock,
      iconClassName: 'text-muted-foreground',
      accentClassName: 'from-muted/30 to-transparent',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {stats.map((stat) => (
        <Card
          key={stat.label}
          className="relative overflow-hidden border-border/60 bg-card/60 backdrop-blur-sm"
        >
          <div
            className={cn(
              'pointer-events-none absolute inset-0 bg-gradient-to-br opacity-80',
              stat.accentClassName,
            )}
          />
          <CardContent className="relative p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
              <div className="flex size-9 items-center justify-center rounded-lg bg-background/60">
                <stat.icon className={cn('size-4', stat.iconClassName)} />
              </div>
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight">{stat.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
