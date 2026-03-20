import { cn } from '@/lib/utils';

export function DataSourceBadge({ isLive }: { isLive: boolean }) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 text-[10px] font-medium px-2 py-0.5 rounded-full',
      isLive ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
    )}>
      <span className={cn('h-1.5 w-1.5 rounded-full', isLive ? 'bg-success' : 'bg-warning')} />
      {isLive ? 'Live' : 'Mock Data'}
    </span>
  );
}
