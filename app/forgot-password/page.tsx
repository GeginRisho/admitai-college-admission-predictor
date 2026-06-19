// app/forgot-password/page.tsx
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth, extractErrorMessage } from '@/components/AuthProvider';
import {
  GraduationCap,
  Mail,
  ArrowLeft,
  KeyRound,
  CheckCircle,
  Copy,
  Check
} from 'lucide-react';

export default function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [devToken, setDevToken] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email address.');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccess('');
    setDevToken('');

    try {
      const token = await forgotPassword(email);
      setSuccess('Recovery link generated successfully.');
      if (token) {
        setDevToken(token);
      }
    } catch (err: unknown) {
      setError(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyToken = () => {
    navigator.clipboard.writeText(devToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white/80 p-8 backdrop-blur-xl shadow-2xl">
          <div className="text-center animate-fadeIn">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 shadow-md shadow-indigo-600/15">
              <KeyRound className="h-7 w-7 text-white" />
            </div>

            <h2 className="text-2xl font-bold text-slate-900">Reset Password</h2>
            <p className="mt-1.5 text-xs text-slate-400 font-bold">
              Enter your email address and we'll help you reset it
            </p>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-center text-xs font-bold text-rose-700 animate-fadeIn">
              {error}
            </div>
          )}

          {success && (
            <div className="mt-4 rounded-xl border border-emerald-250 bg-emerald-50 p-4 text-center text-xs text-emerald-800 animate-fadeIn space-y-3">
              <div className="flex items-center justify-center gap-2 font-bold">
                <CheckCircle className="h-4 w-4 text-emerald-600" />
                {success}
              </div>
              <p className="text-[11px] font-medium leading-relaxed">
                If the email exists, a password reset link has been created.
              </p>
            </div>
          )}

          {devToken && (
            <div className="mt-4 p-4 rounded-2xl border border-indigo-150 bg-indigo-50/50 space-y-3 animate-fadeIn text-xs text-indigo-900">
              <span className="font-bold block uppercase tracking-wider text-[9px] text-indigo-500">Developer Testing Utility</span>
              <p className="text-[11px] font-medium leading-normal text-indigo-755">
                The local backend generated this reset token. Copy it below to reset:
              </p>
              <div className="flex items-center gap-2 bg-white rounded-xl border border-indigo-100 p-2.5">
                <span className="font-mono text-[10px] select-all truncate flex-1">{devToken}</span>
                <button
                  onClick={handleCopyToken}
                  className="p-1.5 hover:bg-slate-50 rounded-lg text-indigo-600 border border-slate-100 transition-all cursor-pointer"
                  title="Copy Token"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
              <Link
                href={`/reset-password?token=${devToken}`}
                className="w-full flex items-center justify-center gap-1.5 font-bold text-white bg-indigo-600 hover:bg-indigo-500 py-2.5 rounded-xl text-center text-[11px] shadow-sm transition-all"
              >
                Proceed to Reset Page
              </Link>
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
                  disabled={isLoading}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-colors disabled:opacity-50"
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
                  Submitting Request...
                </>
              ) : (
                'Request Reset Link'
              )}
            </button>
          </form>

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
      </div>
    </div>
  );
}
