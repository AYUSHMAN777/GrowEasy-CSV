import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const STATUS_STYLES: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP:
    'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  DID_NOT_CONNECT: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  BAD_LEAD: 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300',
  SALE_DONE: 'border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300',
};

const STATUS_LABELS: Record<string, string> = {
  GOOD_LEAD_FOLLOW_UP: 'Good Lead',
  DID_NOT_CONNECT: 'Did Not Connect',
  BAD_LEAD: 'Bad Lead',
  SALE_DONE: 'Sale Done',
};

type CrmStatusBadgeProps = {
  status: string;
};

export function CrmStatusBadge({ status }: CrmStatusBadgeProps) {
  if (!status) {
    return (
      <Badge variant="outline" className="font-normal text-muted-foreground">
        —
      </Badge>
    );
  }

  const style = STATUS_STYLES[status] ?? 'border-border bg-muted/50 text-muted-foreground';
  const label = STATUS_LABELS[status] ?? status.replaceAll('_', ' ');

  return (
    <Badge variant="outline" className={cn('font-medium', style)}>
      {label}
    </Badge>
  );
}
