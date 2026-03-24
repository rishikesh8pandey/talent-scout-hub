import { useCallback } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ErrorState } from '@/components/ErrorState';
import { useApiData } from '@/hooks/use-api-data';
import { api } from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';

const COLORS = ['hsl(220,14%,28%)', 'hsl(152,45%,42%)', 'hsl(38,92%,50%)', 'hsl(210,60%,50%)', 'hsl(262,50%,55%)'];
const emptyReports = { totalApplicants: 0, shortlisted: 0, rejected: 0, selected: 0, onHold: 0, underReview: 0, avgSurveyScore: 0, departmentBreakdown: [], hiringSourceAnalysis: [], monthlyTrend: [] };

export default function Reports() {
  const fetchReports = useCallback(() => api.getReports(), []);
  const { data: reports, loading, error, refetch } = useApiData(fetchReports, emptyReports);

  const statusData = [
    { name: 'Shortlisted', value: reports.shortlisted },
    { name: 'Rejected', value: reports.rejected },
    { name: 'Selected', value: reports.selected },
    { name: 'On Hold', value: reports.onHold },
    { name: 'Under Review', value: reports.underReview },
  ];

  if (error) {
    return (
      <DashboardLayout>
        <div className="mb-6">
          <h1 className="text-2xl font-bold font-serif">Reports</h1>
          <p className="text-muted-foreground">Recruitment analytics and insights</p>
        </div>
        <ErrorState message={error} onRetry={refetch} />
      </DashboardLayout>
    );
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="mb-6">
          <h1 className="text-2xl font-bold font-serif">Reports</h1>
          <p className="text-muted-foreground">Recruitment analytics and insights</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-24 w-full" />)}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold font-serif">Reports</h1>
          <p className="text-muted-foreground">Recruitment analytics and insights</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card><CardContent className="pt-6"><p className="text-xs text-muted-foreground">Total Applicants</p><p className="text-2xl font-bold font-serif">{reports.totalApplicants}</p></CardContent></Card>
          <Card><CardContent className="pt-6"><p className="text-xs text-muted-foreground">Shortlisted</p><p className="text-2xl font-bold font-serif text-success">{reports.shortlisted}</p></CardContent></Card>
          <Card><CardContent className="pt-6"><p className="text-xs text-muted-foreground">Rejected</p><p className="text-2xl font-bold font-serif text-destructive">{reports.rejected}</p></CardContent></Card>
          <Card><CardContent className="pt-6"><p className="text-xs text-muted-foreground">Avg Survey Score</p><p className="text-2xl font-bold font-serif">{reports.avgSurveyScore}/10</p></CardContent></Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader><CardTitle className="text-lg">Department Breakdown</CardTitle></CardHeader>
            <CardContent>
              {reports.departmentBreakdown?.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={reports.departmentBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(40,10%,90%)" />
                    <XAxis dataKey="department" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(220,14%,28%)" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="text-sm text-muted-foreground text-center py-12">No data available</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg">Candidate Status Distribution</CardTitle></CardHeader>
            <CardContent>
              {statusData.some(d => d.value > 0) ? (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                      {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : <p className="text-sm text-muted-foreground text-center py-12">No data available</p>}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle className="text-lg">Monthly Application Trend</CardTitle></CardHeader>
            <CardContent>
              {reports.monthlyTrend?.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={reports.monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(40,10%,90%)" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="applicants" stroke="hsl(220,14%,28%)" strokeWidth={2} dot={{ fill: 'hsl(220,14%,28%)' }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : <p className="text-sm text-muted-foreground text-center py-12">No data available</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-lg">Hiring Source Analysis</CardTitle></CardHeader>
            <CardContent>
              {reports.hiringSourceAnalysis?.length > 0 ? (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={reports.hiringSourceAnalysis} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(40,10%,90%)" />
                    <XAxis type="number" tick={{ fontSize: 12 }} />
                    <YAxis dataKey="source" type="category" tick={{ fontSize: 12 }} width={100} />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(152,45%,42%)" radius={[0,4,4,0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <p className="text-sm text-muted-foreground text-center py-12">No data available</p>}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
