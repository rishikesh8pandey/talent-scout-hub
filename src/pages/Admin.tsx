import { useState, useCallback } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { ErrorState } from '@/components/ErrorState';
import { useApiData } from '@/hooks/use-api-data';
import { api } from '@/lib/api';
import { Trash2, Plus } from 'lucide-react';

export default function Admin() {
  const [newQuestion, setNewQuestion] = useState({ question: '', type: 'multiple_choice', options: '' });
  const [newJob, setNewJob] = useState({ title: '', department: '', location: '', type: 'Full-time' });

  const fetchUsers = useCallback(() => api.getUsers(), []);
  const fetchJobs = useCallback(() => api.getJobs(), []);
  const fetchSurveys = useCallback(() => api.getSurveys(), []);
  const fetchActivity = useCallback(() => api.getActivityLog(), []);

  const { data: users, error: usersError, refetch: usersRefetch } = useApiData(fetchUsers, []);
  const { data: jobs, error: jobsError, refetch: jobsRefetch } = useApiData(fetchJobs, []);
  const { data: surveys, error: surveysError, refetch: surveysRefetch } = useApiData(fetchSurveys, []);
  const { data: activity, error: activityError, refetch: activityRefetch } = useApiData(fetchActivity, []);

  const handleDeleteUser = async (id: string) => {
    try {
      await api.deleteUser(id);
      toast.success('User deleted');
      usersRefetch();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete user');
    }
  };

  const handleAddQuestion = async () => {
    if (!newQuestion.question) { toast.error('Enter a question'); return; }
    try {
      await api.createSurvey({
        question: newQuestion.question,
        type: newQuestion.type,
        options: newQuestion.type === 'multiple_choice' ? newQuestion.options.split(',').map(o => o.trim()) : undefined,
      });
      toast.success('Question added');
      setNewQuestion({ question: '', type: 'multiple_choice', options: '' });
      surveysRefetch();
    } catch (err: any) {
      toast.error(err.message || 'Failed to add question');
    }
  };

  const handleCreateJob = async () => {
    if (!newJob.title) { toast.error('Enter a job title'); return; }
    try {
      await api.createJob({ ...newJob, status: 'open' });
      toast.success('Job created');
      setNewJob({ title: '', department: '', location: '', type: 'Full-time' });
      jobsRefetch();
    } catch (err: any) {
      toast.error(err.message || 'Failed to create job');
    }
  };

  return (
    <DashboardLayout>
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold font-serif">Admin Panel</h1>
          <p className="text-muted-foreground">System management and configuration</p>
        </div>

        <Tabs defaultValue="users">
          <TabsList>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="surveys">Survey Questions</TabsTrigger>
            <TabsTrigger value="jobs">Job Roles</TabsTrigger>
            <TabsTrigger value="activity">Activity Log</TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Manage Users</CardTitle>
                <CardDescription>View and manage platform users</CardDescription>
              </CardHeader>
              <CardContent>
                {usersError ? <ErrorState message={usersError} onRetry={usersRefetch} /> : (users as any[]).length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No users found</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(users as any[]).map((u: any) => (
                        <TableRow key={u.id || u._id}>
                          <TableCell className="font-medium">{u.name || u.fullname}</TableCell>
                          <TableCell>{u.email}</TableCell>
                          <TableCell className="capitalize">{u.role}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteUser(u.id || u._id)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="surveys" className="mt-4 space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-lg">Add Survey Question</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="space-y-2">
                    <Label>Question</Label>
                    <Textarea value={newQuestion.question} onChange={e => setNewQuestion(p => ({ ...p, question: e.target.value }))} placeholder="Enter question text" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label>Type</Label>
                      <Select value={newQuestion.type} onValueChange={v => setNewQuestion(p => ({ ...p, type: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                          <SelectItem value="short_answer">Short Answer</SelectItem>
                          <SelectItem value="yes_no">Yes/No</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {newQuestion.type === 'multiple_choice' && (
                      <div className="space-y-2">
                        <Label>Options (comma separated)</Label>
                        <Input value={newQuestion.options} onChange={e => setNewQuestion(p => ({ ...p, options: e.target.value }))} placeholder="Option 1, Option 2, ..." />
                      </div>
                    )}
                  </div>
                  <Button onClick={handleAddQuestion}>
                    <Plus className="h-4 w-4 mr-1" /> Add Question
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-lg">Existing Questions</CardTitle></CardHeader>
              <CardContent>
                {surveysError ? <ErrorState message={surveysError} onRetry={surveysRefetch} /> : (surveys as any[]).length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No survey questions yet</p>
                ) : (
                  <div className="space-y-2">
                    {(surveys as any[]).map((q: any, i: number) => (
                      <div key={q.id || q._id} className="flex items-center justify-between py-2 px-3 bg-accent/50 rounded-md">
                        <div>
                          <p className="text-sm">{i + 1}. {q.question}</p>
                          <p className="text-xs text-muted-foreground capitalize">{q.type?.replace('_', '/')}</p>
                        </div>
                        <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="jobs" className="mt-4 space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-lg">Create Job Role</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Job Title</Label>
                    <Input value={newJob.title} onChange={e => setNewJob(p => ({ ...p, title: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Department</Label>
                    <Input value={newJob.department} onChange={e => setNewJob(p => ({ ...p, department: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input value={newJob.location} onChange={e => setNewJob(p => ({ ...p, location: e.target.value }))} />
                  </div>
                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select value={newJob.type} onValueChange={v => setNewJob(p => ({ ...p, type: v }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Full-time">Full-time</SelectItem>
                        <SelectItem value="Part-time">Part-time</SelectItem>
                        <SelectItem value="Contract">Contract</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button className="mt-3" onClick={handleCreateJob}>
                  <Plus className="h-4 w-4 mr-1" /> Create Job
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-lg">Existing Jobs</CardTitle></CardHeader>
              <CardContent>
                {jobsError ? <ErrorState message={jobsError} onRetry={jobsRefetch} /> : (jobs as any[]).length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No jobs created yet</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(jobs as any[]).map((j: any) => (
                        <TableRow key={j.id || j._id}>
                          <TableCell className="font-medium">{j.title}</TableCell>
                          <TableCell>{j.department}</TableCell>
                          <TableCell>{j.location}</TableCell>
                          <TableCell>{j.type}</TableCell>
                          <TableCell className={j.status === 'open' ? 'text-success' : 'text-muted-foreground'}>{j.status === 'open' ? 'Open' : 'Closed'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">System Activity Log</CardTitle>
                <CardDescription>Recent platform activity</CardDescription>
              </CardHeader>
              <CardContent>
                {activityError ? <ErrorState message={activityError} onRetry={activityRefetch} /> : (activity as any[]).length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">No activity logged yet</p>
                ) : (
                  <div className="space-y-3">
                    {(activity as any[]).map((a: any) => (
                      <div key={a.id || a._id} className="flex items-start justify-between py-2 border-b border-border last:border-0">
                        <div>
                          <p className="text-sm">{a.action}</p>
                          <p className="text-xs text-muted-foreground">{a.user}</p>
                        </div>
                        <p className="text-xs text-muted-foreground whitespace-nowrap">{a.date}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
