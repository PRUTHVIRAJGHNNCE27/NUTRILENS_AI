import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeartPulse, Lock, Mail, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FeedbackBanner } from '../components/ui/FeedbackBanner';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Unable to sign in. Check your credentials and try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoFill = () => {
    setEmail('demo@nutrilens.ai');
    setPassword('Demo@1234');
    setError(null);
  };

  return (
    <div className="min-h-screen flex bg-[#F4F8FC]">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-[44%] bg-[#0B2545] text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#13315C] opacity-70" />
        <div className="absolute -bottom-28 -left-20 w-96 h-96 rounded-full bg-[#10B981]/15" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10B981] flex items-center justify-center">
            <HeartPulse className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight block">NutriLens AI</span>
            <span className="text-xs text-sky-200/80">Personalized Nutrition & Health Intelligence</span>
          </div>
        </div>

        <div className="relative z-10 space-y-6 max-w-md">
          <h1 className="text-3xl font-extrabold leading-tight">
            Clarity for every food label, lab marker, and daily meal.
          </h1>
          <p className="text-sm text-sky-100/80 leading-relaxed">
            Combine your personal health profile, NutriScan AI label analysis, laboratory
            report tracking, and evidence-grounded nutrition guidance in one unified workspace.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            {[
              'NutriScan Score & Compare',
              'Lab Marker Confirmation',
              'Allergy-Safe Meals',
              'BMI & Trend Charts',
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 text-xs font-medium text-sky-100 bg-white/8 px-3 py-2.5 rounded-xl border border-white/10"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                {item}
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-sky-200/60">
          NutriLens AI provides general wellness and nutritional insights — not medical diagnoses.
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#E2ECF5] shadow-[0_12px_40px_rgba(11,37,69,0.06)] p-8">
          <div className="lg:hidden flex items-center gap-2.5 mb-6">
            <div className="w-9 h-9 rounded-xl bg-[#10B981] flex items-center justify-center">
              <HeartPulse className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold text-[#0B2545]">NutriLens AI</span>
          </div>

          <h2 className="text-2xl font-extrabold text-[#0B2545]">Welcome back</h2>
          <p className="text-sm text-slate-500 mt-1">
            Sign in to access your health dashboard and saved records.
          </p>

          <div className="mt-5">
            <button
              type="button"
              onClick={handleDemoFill}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#E8F2FC] text-[#0B2545] text-xs font-semibold hover:bg-[#D1E5F9] transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#10B981]" />
              Fill Demo Account (demo@nutrilens.ai)
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && <FeedbackBanner variant="error" message={error} onDismiss={() => setError(null)} />}

            <div>
              <label className="block text-xs font-semibold text-[#0B2545] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]/30 focus:border-[#10B981]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B2545] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#10B981]/30 focus:border-[#10B981]"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#0B2545] text-white text-sm font-semibold hover:bg-[#13315C] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-500">
            New to NutriLens AI?{' '}
            <Link to="/register" className="font-semibold text-[#059669] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
