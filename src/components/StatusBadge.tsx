import { statusLabels, statusStyles } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn(
      'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
      statusStyles[status] || 'bg-muted text-muted-foreground'
    )}>
      {statusLabels[status] || status}
    </span>
  );
}
