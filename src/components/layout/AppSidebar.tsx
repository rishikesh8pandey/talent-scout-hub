import { useAuth, UserRole } from '@/lib/auth';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, UserCircle, Briefcase, ClipboardList, MessageSquare,
  BarChart3, Bell, Settings, LogOut, Users, FileText
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', roles: ['admin', 'hr', 'interviewer', 'candidate'] },
  { label: 'My Profile', icon: UserCircle, path: '/profile', roles: ['candidate'] },
  { label: 'Job Application', icon: Briefcase, path: '/apply', roles: ['candidate'] },
  { label: 'Survey', icon: ClipboardList, path: '/survey', roles: ['candidate'] },
  { label: 'My Status', icon: FileText, path: '/status', roles: ['candidate'] },
  { label: 'Candidates', icon: Users, path: '/candidates', roles: ['hr', 'admin'] },
  { label: 'Feedback', icon: MessageSquare, path: '/feedback', roles: ['interviewer'] },
  { label: 'Reports', icon: BarChart3, path: '/reports', roles: ['hr', 'admin'] },
  { label: 'Notifications', icon: Bell, path: '/notifications', roles: ['admin', 'hr', 'interviewer', 'candidate'] },
  { label: 'Admin', icon: Settings, path: '/admin', roles: ['admin'] },
];

export default function AppSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  const filteredItems = navItems.filter(item => item.roles.includes(user.role));

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-card border-r border-border flex flex-col z-30">
      <div className="p-5 border-b border-border">
        <h1 className="text-xl font-bold font-serif tracking-tight text-foreground">RecruitSurvey</h1>
        <p className="text-xs text-muted-foreground mt-0.5 capitalize">{user.role} Portal</p>
      </div>

      <nav className="flex-1 py-3 overflow-y-auto">
        {filteredItems.map(item => {
          const active = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={cn(
                'w-full flex items-center gap-3 px-5 py-2.5 text-sm transition-colors',
                active
                  ? 'bg-accent text-accent-foreground font-medium'
                  : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-medium">
            {user.fullname.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user.fullname}</p>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          </div>
        </div>
        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-destructive transition-colors rounded-md hover:bg-accent"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
