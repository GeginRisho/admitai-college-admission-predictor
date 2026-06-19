// app/register/page.tsx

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
  User,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  MapPin,
  DollarSign,
  Check,
} from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { login, registerUser } = useAuth();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tenthGrade, setTenthGrade] = useState('');
  const [twelfthGrade, setTwelfthGrade] = useState('');
  const [maths, setMaths] = useState('');
  const [physics, setPhysics] = useState('');
  const [chemistry, setChemistry] = useState('');
  const [category, setCategory] = useState('BC');
  
  const [preferredCourse, setPreferredCourse] = useState('CSE');
  const [preferredCollege, setPreferredCollege] = useState('PSG College of Technology');
  const [locationPreference, setLocationPreference] = useState('Coimbatore');

  const [error, setError] = useState('');

  const calculateCutoff = () => {
    const m = Number(maths) || 0;
    const p = Number(physics) || 0;
    const c = Number(chemistry) || 0;
    return m + (p / 2) + (c / 2);
  };

  const nextStep = () => {
    if (step === 1) {
      if (!name || !email || !password) {
        setError('Please fill in all account fields.');
        return;
      }
    }
    if (step === 2) {
      if (!tenthGrade || !twelfthGrade || !maths || !physics || !chemistry) {
        setError('Please enter all your academic performance details.');
        return;
      }
      const m = Number(maths);
      const p = Number(physics);
      const c = Number(chemistry);
      if (m < 0 || m > 100 || p < 0 || p > 100 || c < 0 || c > 100) {
        setError('Marks must be between 0 and 100.');
        return;
      }
    }
    setError('');
    setStep(step + 1);
  };

  const prevStep = () => {
    setError('');
    setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const computedCutoff = calculateCutoff();

    try {
      // 1. Call backend registration API
      await registerUser(name, email, password);

      // Save to localStorage for demo persistence
      localStorage.setItem('student_name', name);
      localStorage.setItem('student_10th', tenthGrade);
      localStorage.setItem('student_12th', twelfthGrade);
      localStorage.setItem('student_maths', maths);
      localStorage.setItem('student_physics', physics);
      localStorage.setItem('student_chemistry', chemistry);
      localStorage.setItem('student_cutoff', computedCutoff.toFixed(2));
      localStorage.setItem('student_category', category);
      localStorage.setItem('student_course', preferredCourse);
      localStorage.setItem('student_college', preferredCollege);
      localStorage.setItem('student_location', locationPreference);

      // 2. Automatically log in on success
      await login(email, password);
      
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(extractErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 grid-bg">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-indigo-500/5 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-cyan-500/5 blur-[130px] pointer-events-none" />

      {/* Floating Home Back Button */}
      <Link
        href="/"
        className="absolute top-6 left-6 z-20 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white/80 px-4 py-2 text-xs font-bold text-slate-600 backdrop-blur-md hover:bg-slate-100 hover:text-slate-900 transition-all cursor-pointer shadow-sm"
      >
        <ArrowLeft className="h-4 w-4 text-indigo-600" />
        Back to Home
      </Link>

      <div className="flex min-h-screen items-center justify-center px-4 py-16">
        <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white/80 p-8 backdrop-blur-xl shadow-2xl">
          
          {/* Logo */}
          <div className="text-center mb-6">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 shadow-md shadow-indigo-600/15">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Create Your Account</h2>
            <p className="text-xs text-slate-400 font-bold mt-1">Get personalized admission probability forecasting</p>
          </div>

          {/* Wizard Progress Bar */}
          <div className="mb-8 flex items-center justify-between relative px-2">
            <div className="absolute top-[18px] left-8 right-8 h-0.5 bg-slate-200 -z-10" />
            <div
              className="absolute top-[18px] left-8 h-0.5 bg-indigo-550 -z-10 transition-all duration-300"
              style={{ width: `${((step - 1) / 2) * 85}%` }}
            />

            {[1, 2, 3].map((s) => (
              <div key={s} className="flex flex-col items-center">
                <div
                  className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold border transition-all duration-300 ${
                    step > s
                      ? 'bg-indigo-600 border-indigo-500 text-white'
                      : step === s
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-700 ring-4 ring-indigo-500/10'
                      : 'bg-slate-50 border-slate-200 text-slate-400'
                  }`}
                >
                  {step > s ? <Check className="h-4 w-4" /> : s}
                </div>
                <span className={`text-[10px] font-bold tracking-wider uppercase mt-2 ${step === s ? 'text-indigo-600' : 'text-slate-400'}`}>
                  {s === 1 ? 'Credentials' : s === 2 ? 'Academics' : 'Target Goals'}
                </span>
              </div>
            ))}
          </div>

          {/* Form Content */}
          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-center text-xs font-bold text-rose-700 animate-fadeIn">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* STEP 1: Account setup */}
            {step === 1 && (
              <div className="space-y-4 animate-fadeIn">
                <div>
                  <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Chen"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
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
                  <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Password</label>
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
              </div>
            )}

            {/* STEP 2: Academic Record */}
            {step === 2 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">10th Grade Percentage (%)</label>
                    <div className="relative">
                      <BookOpen className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                      <input
                        type="number"
                        min="35"
                        max="100"
                        value={tenthGrade}
                        onChange={(e) => setTenthGrade(e.target.value)}
                        placeholder="e.g. 92"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">12th Grade Percentage (%)</label>
                    <div className="relative">
                      <BookOpen className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                      <input
                        type="number"
                        min="35"
                        max="100"
                        value={twelfthGrade}
                        onChange={(e) => setTwelfthGrade(e.target.value)}
                        placeholder="e.g. 88"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 space-y-3">
                  <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">12th Subject Marks (out of 100)</span>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Mathematics</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={maths}
                        onChange={(e) => setMaths(e.target.value)}
                        placeholder="e.g. 90"
                        className="w-full text-xs font-semibold bg-white border border-slate-200 text-slate-800 py-2 px-2.5 rounded-xl outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Physics</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={physics}
                        onChange={(e) => setPhysics(e.target.value)}
                        placeholder="e.g. 85"
                        className="w-full text-xs font-semibold bg-white border border-slate-200 text-slate-800 py-2 px-2.5 rounded-xl outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Chemistry</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={chemistry}
                        onChange={(e) => setChemistry(e.target.value)}
                        placeholder="e.g. 85"
                        className="w-full text-xs font-semibold bg-white border border-slate-200 text-slate-800 py-2 px-2.5 rounded-xl outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center bg-indigo-50/50 border border-indigo-100 p-2.5 rounded-xl mt-1">
                    <span className="text-[11px] text-indigo-900 font-bold">Calculated TNEA Cutoff:</span>
                    <span className="text-xs font-extrabold text-indigo-700">{calculateCutoff().toFixed(2)} / 200</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-wider">Community Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700 py-3 px-3.5 rounded-xl outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="OC">OC (Open Competition)</option>
                    <option value="BC">BC (Backward Class)</option>
                    <option value="BCM">BCM (Backward Class Muslim)</option>
                    <option value="MBC">MBC / DNC (Most Backward Class)</option>
                    <option value="SC">SC (Scheduled Caste)</option>
                    <option value="SCA">SCA (SC Arunthathiyar)</option>
                    <option value="ST">ST (Scheduled Tribe)</option>
                  </select>
                </div>
              </div>
            )}

            {/* STEP 3: Goals & Preferences */}
            {step === 3 && (
              <div className="space-y-4 animate-fadeIn">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Preferred Course</label>
                    <select
                      value={preferredCourse}
                      onChange={(e) => setPreferredCourse(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 px-4 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:bg-white cursor-pointer"
                    >
                      <option value="CSE">Computer Science (CSE)</option>
                      <option value="IT">Information Technology (IT)</option>
                      <option value="ECE">Electronics & Communication (ECE)</option>
                      <option value="EEE">Electrical & Electronics (EEE)</option>
                      <option value="MECH">Mechanical Engineering (Mech)</option>
                      <option value="CIVIL">Civil Engineering (Civil)</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Preferred College</label>
                    <select
                      value={preferredCollege}
                      onChange={(e) => setPreferredCollege(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 px-4 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:bg-white cursor-pointer"
                    >
                      <option value="PSG College of Technology">PSG College of Technology</option>
                      <option value="SSN College of Engineering">SSN College of Engineering</option>
                      <option value="Thiagarajar College of Engineering">Thiagarajar College of Engineering</option>
                      <option value="VIT University Chennai">VIT University Chennai</option>
                      <option value="Anna University (MIT Campus)">Anna University (MIT Campus)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Location Preference</label>
                  <select
                    value={locationPreference}
                    onChange={(e) => setLocationPreference(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 px-4 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:bg-white cursor-pointer"
                  >
                    <option value="Chennai">Chennai</option>
                    <option value="Coimbatore">Coimbatore</option>
                    <option value="Madurai">Madurai</option>
                    <option value="Trichy">Trichy</option>
                    <option value="Salem">Salem</option>
                  </select>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-3 pt-3 border-t border-slate-100">
              {step > 1 && (
                <button
                  type="button"
                  onClick={prevStep}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-4 py-3.5 text-sm font-bold text-slate-600 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-500 cursor-pointer"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3.5 text-sm font-bold text-white transition hover:opacity-95 shadow-md shadow-indigo-600/10 disabled:opacity-50 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Creating Profile...
                    </>
                  ) : (
                    <>
                      Complete Setup
                      <Sparkles className="h-4 w-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </form>

          <div className="mt-6 text-center text-xs font-bold text-slate-500">
            Already have an account?{' '}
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
