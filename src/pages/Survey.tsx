import { useCallback, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { ErrorState } from '@/components/ErrorState';
import { useApiData } from '@/hooks/use-api-data';
import { api } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';

export default function Survey() {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const fetchSurveys = useCallback(() => api.getSurveys(), []);
  const { data: questions, loading, error, refetch } = useApiData(fetchSurveys, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(answers).length < questions.length) {
      toast.error('Please answer all questions');
      return;
    }
    try {
      await api.submitSurveyResponse({ answers });
      toast.success('Survey submitted successfully!');
    } catch (err: any) {
      toast.error(err.message || 'Failed to submit survey');
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold font-serif">Recruitment Survey</h1>
          <p className="text-muted-foreground">Complete all questions in the survey</p>
        </div>

        {error ? <ErrorState message={error} onRetry={refetch} /> : loading ? (
          <div className="space-y-4">{[1,2,3].map(i => <Skeleton key={i} className="h-32 w-full" />)}</div>
        ) : questions.length === 0 ? (
          <Card><CardContent className="py-12 text-center"><p className="text-sm text-muted-foreground">No survey questions available</p></CardContent></Card>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {(questions as any[]).map((q: any, idx: number) => (
              <Card key={q.id || q._id}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-sans font-medium">
                    {idx + 1}. {q.question}
                  </CardTitle>
                  <CardDescription className="text-xs capitalize">{q.type?.replace('_', '/')}</CardDescription>
                </CardHeader>
                <CardContent>
                  {q.type === 'multiple_choice' && q.options && (
                    <RadioGroup value={answers[q.id || q._id] || ''} onValueChange={v => setAnswers(prev => ({ ...prev, [q.id || q._id]: v }))}>
                      {q.options.map((opt: string) => (
                        <div key={opt} className="flex items-center gap-2">
                          <RadioGroupItem value={opt} id={`${q.id || q._id}-${opt}`} />
                          <Label htmlFor={`${q.id || q._id}-${opt}`} className="text-sm font-normal">{opt}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}
                  {q.type === 'short_answer' && (
                    <Input
                      value={answers[q.id || q._id] || ''}
                      onChange={e => setAnswers(prev => ({ ...prev, [q.id || q._id]: e.target.value }))}
                      placeholder="Type your answer..."
                    />
                  )}
                  {q.type === 'yes_no' && (
                    <RadioGroup value={answers[q.id || q._id] || ''} onValueChange={v => setAnswers(prev => ({ ...prev, [q.id || q._id]: v }))}>
                      <div className="flex gap-6">
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="yes" id={`${q.id || q._id}-yes`} />
                          <Label htmlFor={`${q.id || q._id}-yes`} className="text-sm font-normal">Yes</Label>
                        </div>
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value="no" id={`${q.id || q._id}-no`} />
                          <Label htmlFor={`${q.id || q._id}-no`} className="text-sm font-normal">No</Label>
                        </div>
                      </div>
                    </RadioGroup>
                  )}
                </CardContent>
              </Card>
            ))}
            <Button type="submit" className="w-full">Submit Survey</Button>
          </form>
        )}
      </div>
    </DashboardLayout>
  );
}
