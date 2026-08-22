import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Compass, Sparkles, LogIn, KeyRound } from 'lucide-react';
import { useToast } from '../components/ui/Toast';

export const LoginPage: React.FC = () => {
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();
  const { success, error: toastError } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setFormError('Please enter both email and password');
      return;
    }
    try {
      setLoading(true);
      setFormError('');
      await login({ email, password });
      success('Welcome back!');
      navigate('/');
    } catch (err: any) {
      setFormError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role: 'alex' | 'sarah' | 'admin') => {
    try {
      setLoading(true);
      await demoLogin(role);
      success(`Logged in as demo persona: ${role.toUpperCase()}`);
      navigate('/');
    } catch (err: any) {
      toastError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-10 px-4">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/30">
            <Compass className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">Sign in to GlobeTrotter</h1>
          <p className="text-xs text-slate-500">Dream. Plan. Explore the world effortlessly.</p>
        </div>

        {/* Demo Quick Logins Card */}
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            <span>Hackathon 1-Click Demo Login</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleDemoLogin('alex')}
              className="text-[11px] font-bold bg-white text-slate-800 border-emerald-200 hover:bg-emerald-100"
            >
              Alex (User)
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleDemoLogin('sarah')}
              className="text-[11px] font-bold bg-white text-slate-800 border-emerald-200 hover:bg-emerald-100"
            >
              Sarah (User)
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleDemoLogin('admin')}
              className="text-[11px] font-bold bg-white text-purple-700 border-purple-200 hover:bg-purple-50"
            >
              Admin Mode
            </Button>
          </div>
        </div>

        {/* Standard Form */}
        <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
              {formError}
            </div>
          )}

          <Input
            label="Email Address"
            type="email"
            placeholder="you@globetrotter.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <Button variant="primary" type="submit" loading={loading} className="w-full">
            <LogIn className="h-4 w-4" />
            Sign In
          </Button>

          <div className="pt-2 text-center text-xs text-slate-500">
            Don't have an account?{' '}
            <Link to="/signup" className="font-bold text-emerald-600 hover:underline">
              Create free account
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};
