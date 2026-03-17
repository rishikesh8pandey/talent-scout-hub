import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Demo accounts for quick access
  const demoAccounts = [
    { role: 'admin', email: 'admin@demo.com', name: 'Admin User' },
    { role: 'hr', email: 'hr@demo.com', name: 'HR Manager' },
    { role: 'interviewer', email: 'interviewer@demo.com', name: 'Tech Interviewer' },
    { role: 'candidate', email: 'candidate@demo.com', name: 'John Candidate' },
  ] as const;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Mock login — in production, call api.login()
    const demo = demoAccounts.find(a => a.email === email);
    if (demo) {
      login(
        { id: demo.role, fullname: demo.name, email: demo.email, role: demo.role },
        'mock-token'
      );
      toast.success(`Welcome back, ${demo.name}!`);
      navigate('/dashboard');
    } else {
      toast.error('Invalid credentials. Try a demo account.');
    }
    setLoading(false);
  };

  const loginAsDemo = (account: typeof demoAccounts[number]) => {
    login(
      { id: account.role, fullname: account.name, email: account.email, role: account.role },
      'mock-token'
    );
    toast.success(`Logged in as ${account.name}`);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold font-serif text-foreground">RecruitSurvey</h1>
          <p className="text-muted-foreground mt-1">Recruitment Management Platform</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Sign In</CardTitle>
            <CardDescription>Enter your credentials to access the platform</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-4 text-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <Link to="/register" className="text-foreground underline underline-offset-4 hover:text-primary">
                Register
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Quick Demo Access</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {demoAccounts.map(account => (
                <Button
                  key={account.role}
                  variant="outline"
                  size="sm"
                  onClick={() => loginAsDemo(account)}
                  className="text-xs capitalize"
                >
                  {account.role}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
