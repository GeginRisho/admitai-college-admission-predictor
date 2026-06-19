// app/page.tsx

'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  GraduationCap,
  Sparkles,
  Brain,
  MapPin,
  Award,
  ChevronRight,
  ArrowRight,
  Sliders,
} from 'lucide-react';

export default function Home() {
  // Preview calculator states
  const [maths, setMaths] = useState(90);
  const [physics, setPhysics] = useState(85);
  const [chemistry, setChemistry] = useState(85);
  const [category, setCategory] = useState('BC');
  const [course, setCourse] = useState('CSE');

  const calculatePreviewCutoff = () => {
    return maths + (physics / 2) + (chemistry / 2);
  };

  const cutoff = calculatePreviewCutoff();

  const calculatePreviewChance = () => {
    let targetCutoff = 185;
    if (course === 'CSE') targetCutoff = 191;
    else if (course === 'ECE') targetCutoff = 186;
    else if (course === 'IT') targetCutoff = 188;
    else targetCutoff = 178;

    if (category === 'OC') targetCutoff += 4;
    else if (category === 'BC') targetCutoff += 0;
    else if (category === 'MBC') targetCutoff -= 4;
    else if (category === 'SC') targetCutoff -= 14;
    else if (category === 'ST') targetCutoff -= 20;

    const diff = cutoff - targetCutoff;
    const baseChance = 50 + diff * 8;
    return Math.min(Math.max(Math.round(baseChance), 5), 99);
  };

  const chance = calculatePreviewChance();

  const getChanceTier = (val: number) => {
    if (val >= 80) return { text: 'Safe Option (Excellent Chance)', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (val >= 50) return { text: 'Target Option (Strong Chance)', color: 'text-indigo-700 bg-indigo-50 border-indigo-200' };
    return { text: 'Reach Option (Competitive Chance)', color: 'text-amber-700 bg-amber-50 border-amber-200' };
  };

  const tier = getChanceTier(chance);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 text-slate-800 font-sans grid-bg">
      {/* Background Blobs */}
      <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-indigo-600/5 blur-[120px] animate-pulse-slow pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-10%] h-[600px] w-[600px] rounded-full bg-violet-600/5 blur-[130px] animate-pulse-slow pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-md shadow-indigo-500/15">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Admit<span className="text-indigo-600">AI</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-500">
            <a href="#features" className="hover:text-slate-900 transition-colors">Features</a>
            <a href="#demo" className="hover:text-slate-900 transition-colors">Interactive Demo</a>
          </nav>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-semibold text-slate-550 hover:text-slate-900 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition-colors px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-indigo-600/10"
            >
              Get Started
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-6 pt-20 pb-16 lg:pt-32 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Hero Content */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-2 text-indigo-700 text-xs font-bold tracking-wide shadow-sm">
              <Sparkles className="h-4.5 w-4.5 text-indigo-600 animate-pulse" />
              <span>Next-Gen Academic Guidance Engine</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              Predict Your College Admission Chances with
              <span className="block mt-2 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 bg-clip-text text-transparent">
                Precision AI.
              </span>
            </h1>

            <p className="text-lg text-slate-500 font-medium max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Stop guessing your future. Enter your grades, standardized tests, and extracurriculars to unlock precise eligibility forecasts and curated suggestions.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link
                href="/register"
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-700 hover:bg-indigo-500 transition-all px-6 py-4 text-base font-bold text-white shadow-md shadow-indigo-600/10 hover:scale-[1.02]"
              >
                Start Free Evaluation
                <ArrowRight className="h-5 w-5" />
              </Link>
              <a
                href="#demo"
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/60 hover:bg-white transition-colors px-6 py-4 text-base font-bold text-slate-700"
              >
                Try Quick Demo
              </a>
            </div>

            {/* Quick Stats Banner */}
            <div className="pt-6 grid grid-cols-3 gap-6 max-w-md mx-auto lg:mx-0 border-t border-slate-200">
              <div>
                <span className="block text-2xl font-black text-slate-900">95%</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Prediction Accuracy</span>
              </div>
              <div>
                <span className="block text-2xl font-black text-slate-900">500+</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Top Colleges Listed</span>
              </div>
              <div>
                <span className="block text-2xl font-black text-slate-900">10k+</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Students Guided</span>
              </div>
            </div>
          </div>

          {/* Hero Visual Block / Calculator Mockup */}
          <div id="demo" className="lg:col-span-5 relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 to-violet-550/5 rounded-3xl blur-2xl pointer-events-none" />
            <div className="relative glass-card rounded-3xl p-6 border border-slate-200/60 shadow-2xl animate-scaleUp">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <Sliders className="h-5 w-5 text-indigo-600" />
                  <h3 className="font-bold text-slate-900 text-base">Quick Chance Calculator</h3>
                </div>
                <span className="rounded-full bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 uppercase tracking-widest">
                  Live Preview
                </span>
              </div>

              <div className="space-y-6">
                {/* 12th Maths, Physics, Chemistry Inputs */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Maths (100)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={maths}
                      onChange={(e) => setMaths(Math.min(Math.max(Number(e.target.value), 0), 100))}
                      className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-800 py-2 px-2 rounded-xl outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Physics (100)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={physics}
                      onChange={(e) => setPhysics(Math.min(Math.max(Number(e.target.value), 0), 100))}
                      className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-800 py-2 px-2 rounded-xl outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Chemistry (100)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={chemistry}
                      onChange={(e) => setChemistry(Math.min(Math.max(Number(e.target.value), 0), 100))}
                      className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-800 py-2 px-2 rounded-xl outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                </div>

                {/* Calculated Cutoff Display */}
                <div className="flex justify-between items-center bg-indigo-50/50 border border-indigo-100 p-3 rounded-2xl">
                  <span className="text-xs text-indigo-900 font-bold">Calculated TNEA Cutoff:</span>
                  <span className="text-sm font-extrabold text-indigo-700">{cutoff.toFixed(2)} / 200</span>
                </div>

                {/* Category & Course Selection */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Community</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700 py-2.5 px-2.5 rounded-xl outline-none focus:border-indigo-500 cursor-pointer"
                    >
                      <option value="OC">OC (Open)</option>
                      <option value="BC">BC (Backward)</option>
                      <option value="BCM">BCM</option>
                      <option value="MBC">MBC / DNC</option>
                      <option value="SC">SC / SCA</option>
                      <option value="ST">ST (Tribe)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Course Choice</label>
                    <select
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700 py-2.5 px-2.5 rounded-xl outline-none focus:border-indigo-500 cursor-pointer"
                    >
                      <option value="CSE">Computer Science (CSE)</option>
                      <option value="IT">Information Tech (IT)</option>
                      <option value="ECE">Electronics (ECE)</option>
                      <option value="EEE">Electrical (EEE)</option>
                      <option value="MECH">Mechanical (Mech)</option>
                    </select>
                  </div>
                </div>

                {/* Results Preview */}
                <div className="mt-6 p-5 rounded-2xl bg-slate-50 border border-slate-200/60 text-center">
                  <div className="text-xs text-slate-500 font-bold mb-1">Estimated Admission Probability</div>
                  <div className="text-5xl font-black text-slate-900 tracking-tight leading-none my-2">
                    {chance}%
                  </div>
                  <div className={`inline-block text-[11px] font-bold px-3 py-1 rounded-full border ${tier.color}`}>
                    {tier.text}
                  </div>
                </div>

                <Link
                  href="/register"
                  className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 text-sm font-semibold text-white shadow-md transition hover:opacity-95"
                >
                  Create Profile for Full AI Report
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Showcase */}
      <section id="features" className="py-20 lg:py-28 border-t border-slate-200 bg-slate-100/35">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Smarter Career Mapping Driven By Data
            </h2>
            <p className="text-slate-500 font-medium leading-relaxed">
              Our advanced matching system evaluates student records against tens of thousands of historic college cutoffs.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="glass-card glass-card-hover rounded-2xl p-8 border border-slate-200/60">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 mb-6">
                <Brain className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Predictive AI Engine</h3>
              <p className="text-slate-500 font-medium text-xs leading-relaxed">
                Utilize models tuned against historical cutoffs to forecast admission odds for universities.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-card glass-card-hover rounded-2xl p-8 border border-slate-200/60">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 mb-6">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Smart Course Suggestion</h3>
              <p className="text-slate-500 font-medium text-xs leading-relaxed">
                Get recommended for programs based on your aptitude profile, high school grades, and market demand.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-card glass-card-hover rounded-2xl p-8 border border-slate-200/60">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 mb-6">
                <MapPin className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Location & Budget Matching</h3>
              <p className="text-slate-500 font-medium text-xs leading-relaxed">
                Filter universities based on geographical zones, scholarship offerings, and tuition budget structures.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 lg:py-28 border-t border-slate-200">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-2xl mx-auto space-y-4 mb-20">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Get Admission Answers in 4 Simple Steps
            </h2>
            <p className="text-slate-500 font-medium leading-relaxed">
              No long consultations. Get transparent data in a matter of minutes.
            </p>
          </div>

          <div className="relative grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { num: '01', title: 'Complete Student Profile', desc: 'Sync high school transcripts, test marks, and career fields.' },
              { num: '02', title: 'Run Admission Predictor', desc: 'Let our model evaluate acceptance rates vs other applicants.' },
              { num: '03', title: 'Explore Matching Colleges', desc: 'Review colleges grouped into Safe, Target, and Reach tiers.' },
              { num: '04', title: 'Optimize Your Chances', desc: 'Read AI-powered recommendations to boost grades and test scores.' },
            ].map((step, idx) => (
              <div key={idx} className="relative group">
                <div className="text-5xl font-black text-indigo-600/10 group-hover:text-indigo-600/20 transition-colors mb-4">
                  {step.num}
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">{step.title}</h3>
                <p className="text-slate-500 text-xs font-semibold leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-500">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-900">
              Admit<span className="text-indigo-600">AI</span>
            </span>
          </div>

          <p className="text-slate-400 text-xs font-semibold text-center md:text-left">
            © {new Date().getFullYear()} AdmitAI Platform. All rights reserved. Designed for student guidance purposes.
          </p>

          <div className="flex gap-6 text-xs font-bold text-slate-500">
            <a href="#" className="hover:text-slate-900 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Terms of Use</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Support Portal</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
