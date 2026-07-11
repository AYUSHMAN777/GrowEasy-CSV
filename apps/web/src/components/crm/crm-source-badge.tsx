import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const SOURCE_STYLES: Record<string, string> = {
  leads_on_demand: 'border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300',
  meridian_tower: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
  eden_park: 'border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300',
  varah_swamy: 'border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300',
  sarjapur_plots: 'border-pink-500/30 bg-pink-500/10 text-pink-700 dark:text-pink-300',
};

const SOURCE_LABELS: Record<string, string> = {
  leads_on_demand: 'Leads on Demand',
  meridian_tower: 'Meridian Tower',
  eden_park: 'Eden Park',
  varah_swamy: 'Varah Swamy',
  sarjapur_plots: 'Sarjapur Plots',
};

type CrmSourceBadgeProps = {
  source: string;
};

export function CrmSourceBadge({ source }: CrmSourceBadgeProps) {
  if (!source) {
    return (
      <Badge variant="outline" className="font-normal text-muted-foreground">
        —
      </Badge>
    );
  }

  const style = SOURCE_STYLES[source] ?? 'border-border bg-muted/50 text-muted-foreground';
  const label = SOURCE_LABELS[source] ?? source.replaceAll('_', ' ');

  return (
    <Badge variant="outline" className={cn('font-medium', style)}>
      {label}
    </Badge>
  );
}
