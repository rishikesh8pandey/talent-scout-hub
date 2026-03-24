import { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { api } from '@/lib/api';

export default function CandidateProfile() {
  const [form, setForm] = useState({
    fullname: '', email: '', education: '', experience: '', skills: '',
    currentCompany: '', expectedSalary: '', noticePeriod: '', resume: null as File | null,
  });
  const [submitting, setSubmitting] = useState(false);

  const update = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { resume, ...data } = form;
      await api.submitProfile(data);
      toast.success('Profile submitted successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit profile');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold font-serif">Candidate Profile</h1>
          <p className="text-muted-foreground">Complete your profile to apply for positions</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Personal & Professional Details</CardTitle>
            <CardDescription>All fields are required</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullname">Full Name</Label>
                  <Input id="fullname" value={form.fullname} onChange={e => update('fullname', e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={form.email} onChange={e => update('email', e.target.value)} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="education">Education</Label>
                <Input id="education" value={form.education} onChange={e => update('education', e.target.value)} placeholder="e.g., B.Tech Computer Science" required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="experience">Experience</Label>
                  <Input id="experience" value={form.experience} onChange={e => update('experience', e.target.value)} placeholder="e.g., 3 years" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currentCompany">Current Company</Label>
                  <Input id="currentCompany" value={form.currentCompany} onChange={e => update('currentCompany', e.target.value)} required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="skills">Skills</Label>
                <Textarea id="skills" value={form.skills} onChange={e => update('skills', e.target.value)} placeholder="e.g., React, Python, Machine Learning" required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="expectedSalary">Expected Salary</Label>
                  <Input id="expectedSalary" value={form.expectedSalary} onChange={e => update('expectedSalary', e.target.value)} placeholder="e.g., 12 LPA" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="noticePeriod">Notice Period</Label>
                  <Input id="noticePeriod" value={form.noticePeriod} onChange={e => update('noticePeriod', e.target.value)} placeholder="e.g., 30 days" required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="resume">Resume Upload</Label>
                <Input id="resume" type="file" accept=".pdf,.doc,.docx" onChange={e => setForm(prev => ({ ...prev, resume: e.target.files?.[0] || null }))} />
                <p className="text-xs text-muted-foreground">PDF, DOC, or DOCX (max 5MB)</p>
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Profile'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
