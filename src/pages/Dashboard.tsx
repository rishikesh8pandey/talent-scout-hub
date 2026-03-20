import { useCallback } from 'react';
import { useAuth } from '@/lib/auth';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { mockCandidates, mockJobs, mockReports } from '@/lib/mock-data';
import { Users, Briefcase, CheckCircle, Clock, XCircle, TrendingUp } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import { DataSourceBadge } from '@/components/DataSourceBadge';
import { useApiData } from '@/hooks/use-api-data';
import { api } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

function StatCard({ title, value, icon: Icon, description }: { title: string; value: string | number; icon: React.ElementType; description?: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium font-sans">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold font-serif">{value}</div>
        {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
      </CardContent>
    </Card>
  );
}

function AdminDashboard() {
  const fetchCandidates = useCallback(() => api.getCandidates(), []);
  const fetchJobs = useCallback(() => api.getJobs(), []);
  const fetchReports = useCallback(() => api.getReports(), []);

  const { data: candidates, isLive: candidatesLive, loading: cLoading } = useApiData(fetchCandidates, mockCandidates);
  const { data: jobs, isLive: jobsLive } = useApiData(fetchJobs, mockJobs);
  const { data: reports, isLive: reportsLive } = useApiData(fetchReports, mockReports);

  const isLive = candidatesLive || jobsLive || reportsLive;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold font-serif">Admin Dashboard</h1>
          <p className="text-muted-foreground">System overview and management</p>
        </div>
        <DataSourceBadge isLive={isLive} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Applicants" value={reports.totalApplicants} icon={Users} description="+12 this week" />
        <StatCard title="Open Positions" value={jobs.filter((j: any) => j.status === 'open').length} icon={Briefcase} />
        <StatCard title="Selected" value={reports.selected} icon={CheckCircle} description="11.5% conversion" />
        <StatCard title="Avg Survey Score" value={reports.avgSurveyScore} icon={TrendingUp} description="out of 10" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-lg">Recent Candidates</CardTitle></CardHeader>
          <CardContent>
            {cLoading ? (
              <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : (
              <div className="space-y-3">
                {candidates.slice(0, 5).map((c: any) => (
                  <div key={c.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                    <div>
                      <p className="text-sm font-medium">{c.fullname}</p>
                      <p className="text-xs text-muted-foreground">{c.role} · {c.department}</p>
                    </div>
                    <StatusBadge status={c.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-lg">Open Positions</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {jobs.map((j: any) => (
                <div key={j.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{j.title}</p>
                    <p className="text-xs text-muted-foreground">{j.department} · {j.location}</p>
                  </div>
                  <span className={`text-xs font-medium ${j.status === 'open' ? 'text-success' : 'text-muted-foreground'}`}>
                    {j.status === 'open' ? 'Open' : 'Closed'}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function HRDashboard() {
  const fetchCandidates = useCallback(() => api.getCandidates(), []);
  const fetchReports = useCallback(() => api.getReports(), []);

  const { data: candidates, isLive, loading } = useApiData(fetchCandidates, mockCandidates);
  const { data: reports } = useApiData(fetchReports, mockReports);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold font-serif">HR Dashboard</h1>
          <p className="text-muted-foreground">Manage recruitment pipeline</p>
        </div>
        <DataSourceBadge isLive={isLive} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Applicants" value={reports.totalApplicants} icon={Users} />
        <StatCard title="Shortlisted" value={reports.shortlisted} icon={CheckCircle} />
        <StatCard title="Under Review" value={reports.underReview} icon={Clock} />
        <StatCard title="Rejected" value={reports.rejected} icon={XCircle} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pipeline Overview</CardTitle>
          <CardDescription>Recent candidate activity</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : (
            <div className="space-y-3">
              {candidates.map((c: any) => (
                <div key={c.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div className="flex-1">
                    <p className="text-sm font-medium">{c.fullname}</p>
                    <p className="text-xs text-muted-foreground">{c.role} · {c.experience} · {c.skills}</p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function InterviewerDashboard() {
  const fetchCandidates = useCallback(() => api.getCandidates({ status: 'shortlisted' }), []);
  const { data: allCandidates, isLive, loading } = useApiData(fetchCandidates, mockCandidates);

  const interviewCandidates = allCandidates.filter((c: any) => ['shortlisted', 'interview'].includes(c.status));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold font-serif">Interviewer Dashboard</h1>
          <p className="text-muted-foreground">Candidates awaiting your evaluation</p>
        </div>
        <DataSourceBadge isLive={isLive} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Pending Reviews" value={interviewCandidates.length} icon={Clock} />
        <StatCard title="Completed" value={3} icon={CheckCircle} />
        <StatCard title="This Week" value={2} icon={TrendingUp} />
      </div>
      <Card>
        <CardHeader><CardTitle className="text-lg">Assigned Candidates</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : (
            <div className="space-y-3">
              {interviewCandidates.map((c: any) => (
                <div key={c.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{c.fullname}</p>
                    <p className="text-xs text-muted-foreground">{c.role} · {c.experience}</p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function CandidateDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif">Welcome Back</h1>
        <p className="text-muted-foreground">Track your application progress</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Applications" value={2} icon={Briefcase} />
        <StatCard title="Current Status" value="Under Review" icon={Clock} />
        <StatCard title="Surveys Completed" value={1} icon={CheckCircle} />
      </div>
      <Card>
        <CardHeader><CardTitle className="text-lg">Your Applications</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-border">
              <div>
                <p className="text-sm font-medium">Frontend Developer</p>
                <p className="text-xs text-muted-foreground">Engineering · Bangalore</p>
              </div>
              <StatusBadge status="under_review" />
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium">UI/UX Designer</p>
                <p className="text-xs text-muted-foreground">Design · Remote</p>
              </div>
              <StatusBadge status="applied" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();

  const dashboards: Record<string, React.ReactNode> = {
    admin: <AdminDashboard />,
    hr: <HRDashboard />,
    interviewer: <InterviewerDashboard />,
    candidate: <CandidateDashboard />,
  };

  return (
    <DashboardLayout>
      {dashboards[user?.role || 'candidate']}
    </DashboardLayout>
  );
}
