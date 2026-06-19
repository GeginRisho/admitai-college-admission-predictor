// app/reset-password/page.tsx
'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useState, useEffect, Suspense } from 'react';
import { useAuth, extractErrorMessage } from '@/components/AuthProvider';
import {
  GraduationCap,
  Lock,
  ArrowLeft,
  KeyRound,
  CheckCircle,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { resetPassword } = useAuth();
  
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Load token from URL query params
  useEffect(() => {
    const urlToken = searchParams.get('token');
    if (urlToken) {
      setToken(urlToken);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setError('A valid reset verification token is required.');
      return;
    }
    if (!password) {
      setError('Please enter a new password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess(false);

    try {
      await resetPassword(token, password);
      setSuccess(true);
      
      // Auto-redirect to login after 3 seconds
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    } catch (err: unknown) {
      setError(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white/80 p-8 backdrop-blur-xl shadow-2xl">
      <div className="text-center animate-fadeIn">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 shadow-md shadow-indigo-600/15">
          <ShieldCheck className="h-7 w-7 text-white" />
        </div>

        <h2 className="text-2xl font-bold text-slate-900">Define New Password</h2>
        <p className="mt-1.5 text-xs text-slate-400 font-bold">
          Update credentials for your AdmitAI account
        </p>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-center text-xs font-bold text-rose-700 animate-fadeIn flex items-center justify-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {success ? (
        <div className="mt-6 text-center animate-fadeIn space-y-4">
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-xs text-emerald-800 space-y-2">
            <div className="flex items-center justify-center gap-2 font-bold">
              <CheckCircle className="h-4 w-4 text-emerald-600 animate-bounce" />
              Password Updated Successfully!
            </div>
            <p className="text-[11px] font-medium leading-normal">
              Your password has been changed. You will be redirected to the login page shortly...
            </p>
          </div>
          <Link
            href="/login"
            className="block text-xs font-bold text-indigo-600 hover:text-indigo-700"
          >
            Go to Login Now
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4 animate-fadeIn">
          <div>
            <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Verification Code (Reset Token)
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Enter or paste token"
                disabled={isLoading}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-10 pr-4 text-sm text-slate-805 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              New Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isLoading}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-10 pr-4 text-sm text-slate-808 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Confirm New Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isLoading}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-10 pr-4 text-sm text-slate-808 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-colors"
              />
            </div>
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
                Saving Password...
              </>
            ) : (
              'Save & Complete Reset'
            )}
          </button>
        </form>
      )}

      <div className="mt-6 text-center text-xs font-bold text-slate-500">
        Back to{' '}
        <Link
          href="/login"
          className="text-indigo-600 hover:text-indigo-700"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 grid-bg">
      {/* Background Glow */}
      <div className="absolute top-0 left-0 h-96 w-96 rounded-full bg-indigo-500/5 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-cyan-500/5 blur-[130px] pointer-events-none" />

      {/* Floating Login Back Button */}
      <Link
        href="/login"
        className="absolute top-6 left-6 z-20 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-4 py-2 text-xs font-bold text-slate-600 backdrop-blur-md hover:bg-slate-100 hover:text-slate-900 transition-all cursor-pointer shadow-sm"
      >
        <ArrowLeft className="h-4 w-4 text-indigo-600" />
        Back to Login
      </Link>

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6 py-12">
        <Suspense fallback={
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white/80 p-8 backdrop-blur-xl shadow-2xl flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading Reset Parameters...</p>
          </div>
        }>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
