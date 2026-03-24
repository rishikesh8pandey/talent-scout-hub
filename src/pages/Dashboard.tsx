import { useCallback } from 'react';
import { useAuth } from '@/lib/auth';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Briefcase, CheckCircle, Clock, XCircle, TrendingUp } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import { ErrorState } from '@/components/ErrorState';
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

const emptyReports = { totalApplicants: 0, shortlisted: 0, rejected: 0, selected: 0, onHold: 0, underReview: 0, avgSurveyScore: 0, departmentBreakdown: [], hiringSourceAnalysis: [], monthlyTrend: [] };

function AdminDashboard() {
  const fetchCandidates = useCallback(() => api.getCandidates(), []);
  const fetchJobs = useCallback(() => api.getJobs(), []);
  const fetchReports = useCallback(() => api.getReports(), []);

  const { data: candidates, loading: cLoading, error: cError, refetch: cRefetch } = useApiData(fetchCandidates, []);
  const { data: jobs } = useApiData(fetchJobs, []);
  const { data: reports } = useApiData(fetchReports, emptyReports);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif">Admin Dashboard</h1>
        <p className="text-muted-foreground">System overview and management</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Applicants" value={reports.totalApplicants} icon={Users} />
        <StatCard title="Open Positions" value={jobs.filter((j: any) => j.status === 'open').length} icon={Briefcase} />
        <StatCard title="Selected" value={reports.selected} icon={CheckCircle} />
        <StatCard title="Avg Survey Score" value={reports.avgSurveyScore} icon={TrendingUp} description="out of 10" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-lg">Recent Candidates</CardTitle></CardHeader>
          <CardContent>
            {cError ? <ErrorState message={cError} onRetry={cRefetch} /> : cLoading ? (
              <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
            ) : candidates.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No candidates yet</p>
            ) : (
              <div className="space-y-3">
                {candidates.slice(0, 5).map((c: any) => (
                  <div key={c.id || c._id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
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
            {jobs.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No positions created yet</p>
            ) : (
              <div className="space-y-3">
                {jobs.map((j: any) => (
                  <div key={j.id || j._id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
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
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function HRDashboard() {
  const fetchCandidates = useCallback(() => api.getCandidates(), []);
  const fetchReports = useCallback(() => api.getReports(), []);

  const { data: candidates, loading, error, refetch } = useApiData(fetchCandidates, []);
  const { data: reports } = useApiData(fetchReports, emptyReports);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif">HR Dashboard</h1>
        <p className="text-muted-foreground">Manage recruitment pipeline</p>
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
          {error ? <ErrorState message={error} onRetry={refetch} /> : loading ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : candidates.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No candidates in pipeline</p>
          ) : (
            <div className="space-y-3">
              {candidates.map((c: any) => (
                <div key={c.id || c._id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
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
  const { data: allCandidates, loading, error, refetch } = useApiData(fetchCandidates, []);

  const interviewCandidates = allCandidates.filter((c: any) => ['shortlisted', 'interview'].includes(c.status));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif">Interviewer Dashboard</h1>
        <p className="text-muted-foreground">Candidates awaiting your evaluation</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Pending Reviews" value={interviewCandidates.length} icon={Clock} />
        <StatCard title="Completed" value={0} icon={CheckCircle} />
        <StatCard title="This Week" value={0} icon={TrendingUp} />
      </div>
      <Card>
        <CardHeader><CardTitle className="text-lg">Assigned Candidates</CardTitle></CardHeader>
        <CardContent>
          {error ? <ErrorState message={error} onRetry={refetch} /> : loading ? (
            <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : interviewCandidates.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No candidates assigned for interview</p>
          ) : (
            <div className="space-y-3">
              {interviewCandidates.map((c: any) => (
                <div key={c.id || c._id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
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
  const fetchCandidates = useCallback(() => api.getCandidates(), []);
  const { data: applications, loading, error, refetch } = useApiData(fetchCandidates, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-serif">Welcome Back</h1>
        <p className="text-muted-foreground">Track your application progress</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Applications" value={applications.length} icon={Briefcase} />
        <StatCard title="Current Status" value={applications[0]?.status?.replace('_', ' ') || 'N/A'} icon={Clock} />
        <StatCard title="Surveys Completed" value={0} icon={CheckCircle} />
      </div>
      <Card>
        <CardHeader><CardTitle className="text-lg">Your Applications</CardTitle></CardHeader>
        <CardContent>
          {error ? <ErrorState message={error} onRetry={refetch} /> : loading ? (
            <div className="space-y-3">{[1,2].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : applications.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No applications yet. Apply for a job to get started.</p>
          ) : (
            <div className="space-y-3">
              {applications.map((a: any) => (
                <div key={a.id || a._id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{a.role || a.jobTitle}</p>
                    <p className="text-xs text-muted-foreground">{a.department}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              ))}
            </div>
          )}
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
