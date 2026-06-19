// app/login/page.tsx

'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useAuth, extractErrorMessage } from '@/components/AuthProvider';
import {
  GraduationCap,
  Sparkles,
  Mail,
  Lock,
  LogIn,
  MapPin,
  Brain,
  ArrowLeft,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const userRole = await login(email, password);
      
      // Determine landing page directly at redirect phase
      if (userRole === 'SUPER_ADMIN') {
        router.push('/super-admin');
      } else if (userRole === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (err: unknown) {
      setError(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 grid-bg">
      {/* Background Glow */}
      <div className="absolute top-0 left-0 h-96 w-96 rounded-full bg-indigo-500/5 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-cyan-500/5 blur-[130px] pointer-events-none" />

      {/* Floating Home Back Button */}
      <Link
        href="/"
        className="absolute top-6 left-6 z-20 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-4 py-2 text-xs font-bold text-slate-600 backdrop-blur-md hover:bg-slate-100 hover:text-slate-900 transition-all cursor-pointer shadow-sm"
      >
        <ArrowLeft className="h-4 w-4 text-indigo-600" />
        Back to Home
      </Link>

      <div className="relative z-10 flex min-h-screen">
        {/* Left Section */}
        <div className="hidden lg:flex w-1/2 flex-col justify-center px-16 border-r border-slate-200 bg-white/40 backdrop-blur-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-55 px-4 py-2 w-fit mb-8 shadow-sm">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <span className="text-sm text-indigo-700 font-bold">
              AI Powered Career Guidance
            </span>
          </div>

          <h1 className="text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Admit<span className="text-indigo-600">AI</span>
            <span className="block text-2xl font-bold text-slate-500 mt-2">
              Admission Intelligence Platform
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-500 font-medium">
            Predict your probability of getting into target colleges, view AI-suggested study streams, and check cutoff rankings in real-time.
          </p>

          {/* Features */}
          <div className="mt-10 space-y-6">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                <Brain className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800">AI Acceptance Forecast</h4>
                <p className="text-xs text-slate-500 font-medium">Matches high school data against historic cutoffs</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800">Curated Recommendations</h4>
                <p className="text-xs text-slate-500 font-medium">Course recommendations customized to your score profile</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-800">Location & Budget Matching</h4>
                <p className="text-xs text-slate-500 font-medium">Align matches with geographic limits and budget preferences</p>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="mt-14 grid grid-cols-3 gap-4 max-w-md">
            <div className="rounded-2xl border border-slate-200 bg-white/60 p-4 backdrop-blur-md">
              <h2 className="text-2xl font-black text-slate-900">500+</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Colleges</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white/60 p-4 backdrop-blur-md">
              <h2 className="text-2xl font-black text-slate-900">50+</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Courses</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white/60 p-4 backdrop-blur-md">
              <h2 className="text-2xl font-black text-slate-900">95%</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Accuracy</p>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex flex-1 items-center justify-center px-6 py-12">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white/80 p-8 backdrop-blur-xl shadow-2xl">
            <div className="text-center animate-fadeIn">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 shadow-md shadow-indigo-600/15">
                <GraduationCap className="h-7 w-7 text-white" />
              </div>

              <h2 className="text-2xl font-bold text-slate-900">Welcome Back</h2>
              <p className="mt-1.5 text-xs text-slate-400 font-bold">
                Please enter your details to sign in
              </p>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-center text-xs font-bold text-rose-700 animate-fadeIn">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4 animate-fadeIn">
              <div>
                <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex.chen@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-bold text-slate-500 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="rounded border-slate-300 text-indigo-600 accent-indigo-600 focus:ring-0 cursor-pointer" />
                  Remember me
                </label>
                <Link href="/forgot-password" className="text-indigo-600 hover:text-indigo-700">Forgot password?</Link>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-600/10 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Signing In...
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 text-center text-xs font-bold text-slate-500">
              Don't have an account?{' '}
              <Link
                href="/register"
                className="text-indigo-600 hover:text-indigo-700"
              >
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}