import { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { mockNotifications } from '@/lib/mock-data';
import { Bell, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Notifications() {
  const [notifications, setNotifications] = useState(mockNotifications);

  const markRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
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

        <div className="space-y-2">
          {notifications.map(n => (
            <Card key={n.id} className={cn(!n.read && 'border-l-2 border-l-info')}>
              <CardContent className="flex items-start gap-3 py-4">
                <Bell className={cn('h-4 w-4 mt-0.5', n.read ? 'text-muted-foreground' : 'text-info')} />
                <div className="flex-1">
                  <p className={cn('text-sm', !n.read && 'font-medium')}>{n.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">{n.date}</p>
                </div>
                {!n.read && (
                  <Button variant="ghost" size="sm" onClick={() => markRead(n.id)} className="text-xs">
                    Mark read
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
