import { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { mockSurveyQuestions } from '@/lib/mock-data';

export default function Survey() {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.keys(answers).length < mockSurveyQuestions.length) {
      toast.error('Please answer all questions');
      return;
    }
    toast.success('Survey submitted successfully!');
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold font-serif">Recruitment Survey</h1>
          <p className="text-muted-foreground">Complete all questions in the survey</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mockSurveyQuestions.map((q, idx) => (
            <Card key={q.id}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-sans font-medium">
                  {idx + 1}. {q.question}
                </CardTitle>
                <CardDescription className="text-xs capitalize">{q.type.replace('_', '/')}</CardDescription>
              </CardHeader>
              <CardContent>
                {q.type === 'multiple_choice' && q.options && (
                  <RadioGroup value={answers[q.id] || ''} onValueChange={v => setAnswers(prev => ({ ...prev, [q.id]: v }))}>
                    {q.options.map(opt => (
                      <div key={opt} className="flex items-center gap-2">
                        <RadioGroupItem value={opt} id={`${q.id}-${opt}`} />
                        <Label htmlFor={`${q.id}-${opt}`} className="text-sm font-normal">{opt}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                )}
                {q.type === 'short_answer' && (
                  <Input
                    value={answers[q.id] || ''}
                    onChange={e => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                    placeholder="Type your answer..."
                  />
                )}
                {q.type === 'yes_no' && (
                  <RadioGroup value={answers[q.id] || ''} onValueChange={v => setAnswers(prev => ({ ...prev, [q.id]: v }))}>
                    <div className="flex gap-6">
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="yes" id={`${q.id}-yes`} />
                        <Label htmlFor={`${q.id}-yes`} className="text-sm font-normal">Yes</Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <RadioGroupItem value="no" id={`${q.id}-no`} />
                        <Label htmlFor={`${q.id}-no`} className="text-sm font-normal">No</Label>
                      </div>
                    </div>
                  </RadioGroup>
                )}
              </CardContent>
            </Card>
          ))}
          <Button type="submit" className="w-full">Submit Survey</Button>
        </form>
      </div>
    </DashboardLayout>
  );
}
