import { useState, useCallback } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';
import { ErrorState } from '@/components/ErrorState';
import { useApiData } from '@/hooks/use-api-data';
import { api } from '@/lib/api';

export default function Feedback() {
  const [candidateId, setCandidateId] = useState('');
  const [technical, setTechnical] = useState([7]);
  const [communication, setCommunication] = useState([7]);
  const [problemSolving, setProblemSolving] = useState([7]);
  const [comments, setComments] = useState('');
  const [recommendation, setRecommendation] = useState('');

  const fetchCandidates = useCallback(() => api.getCandidates(), []);
  const { data: candidates, error, refetch } = useApiData(fetchCandidates, []);

  const interviewCandidates = candidates.filter((c: any) => ['shortlisted', 'interview'].includes(c.status));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candidateId || !recommendation) { toast.error('Please fill all fields'); return; }
    try {
      await api.submitFeedback({
        candidate_id: candidateId,
        technical: technical[0],
        communication: communication[0],
        problem_solving: problemSolving[0],
        comments,
        recommendation,
      });
      toast.success('Feedback submitted successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit feedback');
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold font-serif">Interview Feedback</h1>
          <p className="text-muted-foreground">Submit your evaluation for interviewed candidates</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Evaluation Form</CardTitle>
            <CardDescription>Rate the candidate on each parameter (1-10)</CardDescription>
          </CardHeader>
          <CardContent>
            {error ? <ErrorState message={error} onRetry={refetch} /> : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label>Select Candidate</Label>
                  <Select value={candidateId} onValueChange={setCandidateId}>
                    <SelectTrigger><SelectValue placeholder="Choose a candidate" /></SelectTrigger>
                    <SelectContent>
                      {interviewCandidates.length === 0 ? (
                        <SelectItem value="_none" disabled>No candidates available</SelectItem>
                      ) : interviewCandidates.map((c: any) => (
                        <SelectItem key={c.id || c._id} value={c.id || c._id}>{c.fullname} — {c.role}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label>Technical Skills</Label>
                      <span className="text-sm font-medium text-foreground">{technical[0]}/10</span>
                    </div>
                    <Slider value={technical} onValueChange={setTechnical} max={10} min={1} step={1} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label>Communication</Label>
                      <span className="text-sm font-medium text-foreground">{communication[0]}/10</span>
                    </div>
                    <Slider value={communication} onValueChange={setCommunication} max={10} min={1} step={1} />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label>Problem Solving</Label>
                      <span className="text-sm font-medium text-foreground">{problemSolving[0]}/10</span>
                    </div>
                    <Slider value={problemSolving} onValueChange={setProblemSolving} max={10} min={1} step={1} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="comments">Comments</Label>
                  <Textarea id="comments" value={comments} onChange={e => setComments(e.target.value)} placeholder="Additional observations..." rows={4} />
                </div>

                <div className="space-y-2">
                  <Label>Final Recommendation</Label>
                  <RadioGroup value={recommendation} onValueChange={setRecommendation}>
                    <div className="flex items-center gap-2"><RadioGroupItem value="strong_yes" id="sy" /><Label htmlFor="sy" className="font-normal">Strong Yes</Label></div>
                    <div className="flex items-center gap-2"><RadioGroupItem value="yes" id="y" /><Label htmlFor="y" className="font-normal">Yes</Label></div>
                    <div className="flex items-center gap-2"><RadioGroupItem value="maybe" id="m" /><Label htmlFor="m" className="font-normal">Maybe</Label></div>
                    <div className="flex items-center gap-2"><RadioGroupItem value="no" id="n" /><Label htmlFor="n" className="font-normal">No</Label></div>
                    <div className="flex items-center gap-2"><RadioGroupItem value="strong_no" id="sn" /><Label htmlFor="sn" className="font-normal">Strong No</Label></div>
                  </RadioGroup>
                </div>

                <Button type="submit" className="w-full">Submit Feedback</Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
