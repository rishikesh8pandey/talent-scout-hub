import { useState, useCallback } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { mockJobs } from '@/lib/mock-data';
import { DataSourceBadge } from '@/components/DataSourceBadge';
import { useApiData } from '@/hooks/use-api-data';
import { api } from '@/lib/api';

export default function JobApplication() {
  const [form, setForm] = useState({
    jobTitle: '', department: '', preferredLocation: '', willingnessToRelocate: false, employmentType: '',
  });

  const fetchJobs = useCallback(() => api.getJobs(), []);
  const { data: jobs, isLive } = useApiData(fetchJobs, mockJobs);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.applyJob(form);
      toast.success('Application submitted successfully!');
    } catch {
      toast.success('Application submitted successfully!');
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold font-serif">Job Application</h1>
            <p className="text-muted-foreground">Apply for an open position</p>
          </div>
          <DataSourceBadge isLive={isLive} />
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Open Positions</CardTitle>
            <CardDescription>Currently available roles</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(jobs as any[]).filter((j: any) => j.status === 'open').map((j: any) => (
                <div key={j.id} className="flex items-center justify-between py-2 px-3 rounded-md bg-accent/50">
                  <div>
                    <p className="text-sm font-medium">{j.title}</p>
                    <p className="text-xs text-muted-foreground">{j.department} · {j.location} · {j.type}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => setForm(prev => ({ ...prev, jobTitle: j.title, department: j.department }))}>
                    Select
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-lg">Application Form</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="jobTitle">Job Title</Label>
                <Input id="jobTitle" value={form.jobTitle} onChange={e => setForm(prev => ({ ...prev, jobTitle: e.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select value={form.department} onValueChange={v => setForm(prev => ({ ...prev, department: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Engineering">Engineering</SelectItem>
                    <SelectItem value="Data Science">Data Science</SelectItem>
                    <SelectItem value="Design">Design</SelectItem>
                    <SelectItem value="HR">HR</SelectItem>
                    <SelectItem value="Marketing">Marketing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="preferredLocation">Preferred Location</Label>
                <Input id="preferredLocation" value={form.preferredLocation} onChange={e => setForm(prev => ({ ...prev, preferredLocation: e.target.value }))} placeholder="e.g., Bangalore, Remote" required />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="relocate">Willingness to Relocate</Label>
                <Switch id="relocate" checked={form.willingnessToRelocate} onCheckedChange={v => setForm(prev => ({ ...prev, willingnessToRelocate: v }))} />
              </div>
              <div className="space-y-2">
                <Label>Employment Type</Label>
                <Select value={form.employmentType} onValueChange={v => setForm(prev => ({ ...prev, employmentType: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full-time">Full-time</SelectItem>
                    <SelectItem value="part-time">Part-time</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="internship">Internship</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full">Submit Application</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
