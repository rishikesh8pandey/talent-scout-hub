import { useState, useCallback } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ErrorState } from '@/components/ErrorState';
import { useApiData } from '@/hooks/use-api-data';
import { api } from '@/lib/api';
import { Bell, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export default function Notifications() {
  const fetchNotifications = useCallback(() => api.getNotifications(), []);
  const { data: initialNotifications, error, refetch, loading } = useApiData(fetchNotifications, []);
  const [notifications, setNotifications] = useState<any[] | null>(null);

  const items = notifications ?? initialNotifications;

  const markRead = async (id: string) => {
    setNotifications(prev => (prev ?? initialNotifications).map((n: any) => n.id === id || n._id === id ? { ...n, read: true } : n));
    try {
      await api.markNotificationRead(id);
    } catch (err: any) {
      toast.error(err.message || 'Failed to mark as read');
    }
  };

  const markAllRead = () => {
    setNotifications(prev => (prev ?? initialNotifications).map((n: any) => ({ ...n, read: true })));
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold font-serif">Notifications</h1>
            <p className="text-muted-foreground">Stay updated on your recruitment activity</p>
          </div>
          <Button variant="outline" size="sm" onClick={markAllRead}>
            <Check className="h-3 w-3 mr-1" /> Mark all read
          </Button>
        </div>

        {error ? <ErrorState message={error} onRetry={refetch} /> : loading ? (
          <p className="text-sm text-muted-foreground text-center py-12">Loading notifications...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-12">No notifications yet</p>
        ) : (
          <div className="space-y-2">
            {items.map((n: any) => (
              <Card key={n.id || n._id} className={cn(!n.read && 'border-l-2 border-l-info')}>
                <CardContent className="flex items-start gap-3 py-4">
                  <Bell className={cn('h-4 w-4 mt-0.5', n.read ? 'text-muted-foreground' : 'text-info')} />
                  <div className="flex-1">
                    <p className={cn('text-sm', !n.read && 'font-medium')}>{n.message}</p>
                    <p className="text-xs text-muted-foreground mt-1">{n.date}</p>
                  </div>
                  {!n.read && (
                    <Button variant="ghost" size="sm" onClick={() => markRead(n.id || n._id)} className="text-xs">
                      Mark read
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
