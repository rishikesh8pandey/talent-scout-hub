import { useCallback } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import StatusBadge from '@/components/StatusBadge';
import { ErrorState } from '@/components/ErrorState';
import { useApiData } from '@/hooks/use-api-data';
import { api } from '@/lib/api';
import { CheckCircle, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

const statusFlow = ['applied', 'under_review', 'shortlisted', 'interview', 'selected'];

export default function CandidateStatus() {
  const fetchCandidates = useCallback(() => api.getCandidates(), []);
  const { data: candidates, loading, error, refetch } = useApiData(fetchCandidates, []);

  const myApplication = candidates[0];
  const currentStatus = myApplication?.status || 'applied';
  const currentIdx = statusFlow.indexOf(currentStatus);

  if (error) {
    return (
      <DashboardLayout>
        <div className="max-w-2xl">
          <div className="mb-6">
            <h1 className="text-2xl font-bold font-serif">Application Status</h1>
            <p className="text-muted-foreground">Track your recruitment progress</p>
          </div>
          <ErrorState message={error} onRetry={refetch} />
        </div>
      </DashboardLayout>
    );
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="max-w-2xl">
          <div className="mb-6">
            <h1 className="text-2xl font-bold font-serif">Application Status</h1>
            <p className="text-muted-foreground">Track your recruitment progress</p>
          </div>
          <Skeleton className="h-32 w-full mb-6" />
          <Skeleton className="h-64 w-full" />
        </div>
      </DashboardLayout>
    );
  }

  if (!myApplication) {
    return (
      <DashboardLayout>
        <div className="max-w-2xl">
          <div className="mb-6">
            <h1 className="text-2xl font-bold font-serif">Application Status</h1>
            <p className="text-muted-foreground">Track your recruitment progress</p>
          </div>
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-sm text-muted-foreground">No application found. Submit your profile to get started.</p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold font-serif">Application Status</h1>
          <p className="text-muted-foreground">Track your recruitment progress</p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Current Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <StatusBadge status={currentStatus} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Progress Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-0">
              {statusFlow.map((status, idx) => {
                const completed = idx <= currentIdx;
                const isCurrent = idx === currentIdx;
                return (
                  <div key={status} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      {completed ? (
                        <CheckCircle className={cn('h-5 w-5', isCurrent ? 'text-info' : 'text-success')} />
                      ) : (
                        <Circle className="h-5 w-5 text-muted-foreground/40" />
                      )}
                      {idx < statusFlow.length - 1 && (
                        <div className={cn('w-px h-8', completed ? 'bg-success' : 'bg-border')} />
                      )}
                    </div>
                    <div className="pb-6">
                      <p className={cn('text-sm font-medium', !completed && 'text-muted-foreground')}>
                        {status.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}
                      </p>
                      {isCurrent && <p className="text-xs text-muted-foreground mt-0.5">You are here</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
