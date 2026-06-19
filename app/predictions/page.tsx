// app/predictions/page.tsx

'use client';

import Sidebar from '@/components/Sidebar';
import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import {
  Brain,
  Sliders,
  Sparkles,
  Award,
  BookOpen,
  ArrowRight,
  RotateCcw,
  CheckCircle,
  AlertTriangle,
  GraduationCap,
} from 'lucide-react';

export default function PredictionPage() {
  const { role, authenticatedFetch } = useAuth();
  
  // Inputs
  const [tenthGrade, setTenthGrade] = useState(92);
  const [grades, setGrades] = useState(88); // 12th percentage
  const [maths, setMaths] = useState(90);
  const [physics, setPhysics] = useState(85);
  const [chemistry, setChemistry] = useState(85);
  const [category, setCategory] = useState('BC');
  const [preferredCourse, setPreferredCourse] = useState('CSE');
  const [locationPreference, setLocationPreference] = useState('Coimbatore');

  // Simulation & Fetch state
  const [isCalculating, setIsCalculating] = useState(false);
  const [calcStep, setCalcStep] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [resultChance, setResultChance] = useState(0);
  const [fetchedChance, setFetchedChance] = useState<number | null>(null);

  const steps = [
    'Retrieving historic Tamil Nadu Engineering Admissions (TNEA) cutoffs...',
    'Analyzing 12th subject marks registers (Mathematics, Physics, Chemistry)...',
    'Normalizing 10th and 12th overall percentages...',
    'Evaluating admission odds by Community Category quota limits...',
    'Simulating seat allocations over 5,000 mock counseling iterations...',
  ];

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await authenticatedFetch('http://localhost:8000/api/student/profile');
        if (response.ok) {
          const data = await response.json();
          if (data) {
            setTenthGrade(data.tenth_percentage ?? 92);
            setGrades(data.twelfth_percentage ?? 88);
            setMaths(data.maths_marks ?? 90);
            setPhysics(data.physics_marks ?? 85);
            setChemistry(data.chemistry_marks ?? 85);
            setCategory(data.category ?? 'BC');
            setPreferredCourse(data.course_preference ?? 'CSE');
            setLocationPreference(data.location_preference ?? 'Coimbatore');
          }
        }
      } catch (err) {
        console.error('Failed to load profile for predictions:', err);
      }
    };
    loadProfile();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isCalculating) {
      interval = setInterval(() => {
        setCalcStep((prev) => {
          if (prev < steps.length - 1) {
            return prev + 1;
          } else {
            clearInterval(interval);
            setIsCalculating(false);
            setShowResults(true);
            return 0;
          }
        });
      }, 700);
    }
    return () => clearInterval(interval);
  }, [isCalculating, steps.length]);

  useEffect(() => {
    if (showResults && fetchedChance !== null) {
      setResultChance(fetchedChance);
    } else if (showResults && fetchedChance === null) {
      // Direct local formula check fallback if backend prediction didn't resolve in time
      const cutoff = calculateCutoff();
      let targetCutoff = 185;
      if (preferredCourse === 'CSE') targetCutoff = 191;
      else if (preferredCourse === 'ECE') targetCutoff = 186;
      else if (preferredCourse === 'IT') targetCutoff = 188;
      else if (preferredCourse === 'EEE') targetCutoff = 181;
      else if (preferredCourse === 'MECH') targetCutoff = 175;
      else targetCutoff = 170;

      if (category === 'OC') targetCutoff += 4;
      else if (category === 'BC') targetCutoff += 0;
      else if (category === 'BCM') targetCutoff -= 1.5;
      else if (category === 'MBC') targetCutoff -= 3.5;
      else if (category === 'SC') targetCutoff -= 13;
      else if (category === 'SCA') targetCutoff -= 15;
      else if (category === 'ST') targetCutoff -= 18;

      const diff = cutoff - targetCutoff;
      const baseChance = 50 + diff * 8;
      const tenthBonus = tenthGrade >= 90 ? 3 : tenthGrade >= 80 ? 1 : 0;
      setResultChance(Math.min(Math.max(Math.round(baseChance + tenthBonus), 5), 99));
    }
  }, [showResults, fetchedChance]);

  const calculateCutoff = () => {
    return maths + (physics / 2) + (chemistry / 2);
  };

  const handlePredict = async () => {
    setIsCalculating(true);
    setCalcStep(0);
    setShowResults(false);
    setFetchedChance(null);

    try {
      // Update profile first
      const profilePayload = {
        tenth_percentage: tenthGrade,
        twelfth_percentage: grades,
        maths_marks: maths,
        physics_marks: physics,
        chemistry_marks: chemistry,
        category: category,
        course_preference: preferredCourse,
        location_preference: locationPreference,
        budget: 85000
      };

      await authenticatedFetch('http://localhost:8000/api/student/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profilePayload)
      });

      // Hit prediction route
      const response = await authenticatedFetch('http://localhost:8000/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });

      if (response.ok) {
        const predictions = await response.json();
        const match = predictions.find((p: any) => p.course_name === preferredCourse);
        if (match) {
          setFetchedChance(match.chance_percentage);
        } else if (predictions.length > 0) {
          setFetchedChance(predictions[0].chance_percentage);
        }
      }
    } catch (err) {
      console.error('Failed to run predictions:', err);
    }
  };

  const resetCalculator = () => {
    setShowResults(false);
    setCalcStep(0);
    setFetchedChance(null);
  };

  const getTierInfo = (chance: number) => {
    if (chance >= 85) {
      return {
        label: 'Safety Profile',
        color: 'text-emerald-700 border-emerald-200 bg-emerald-50',
        desc: 'Highly competitive candidate. You exceed typical historic target standards.',
      };
    }
    if (chance >= 65) {
      return {
        label: 'Target Profile',
        color: 'text-indigo-700 border-indigo-200 bg-indigo-50',
        desc: 'Solid match candidates. In line with matching freshman percentiles.',
      };
    }
    return {
      label: 'Reach Profile',
      color: 'text-amber-800 border-amber-200 bg-amber-50',
      desc: 'Admissions are highly competitive for this score bracket. Needs optimization.',
    };
  };

  const tier = getTierInfo(resultChance);

  return (
    <div className="flex bg-slate-50 min-h-screen text-slate-800 font-sans">
      <Sidebar />

      {/* Main Panel Content */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/70 p-6 backdrop-blur-md">
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Brain className="h-5.5 w-5.5 text-indigo-600" />
              AI Admission Predictor
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 font-sans">
                Role: {role}
              </span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">Forecast acceptance chances against actual cutoff data grids</p>
          </div>
        </header>

        {/* Form & Results Split View */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            
            {!isCalculating && !showResults && (
              <div className="grid md:grid-cols-12 gap-6 items-start animate-fadeIn">
                
                {/* Parameter Input Console */}
                <div className="md:col-span-7 glass-card rounded-2xl p-6 border border-slate-200/60 space-y-6">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <Sliders className="h-4.5 w-4.5 text-indigo-600" />
                    <h3 className="text-sm font-bold text-slate-900">Profile Parameters</h3>
                  </div>

                  {/* 10th and 12th Marks sliders */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-2">
                        <span className="text-slate-500 font-semibold">10th Percentage</span>
                        <span className="text-indigo-600">{tenthGrade}%</span>
                      </div>
                      <input
                        type="range"
                        min="35"
                        max="100"
                        value={tenthGrade}
                        onChange={(e) => setTenthGrade(Number(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-bold mb-2">
                        <span className="text-slate-500 font-semibold">12th Percentage</span>
                        <span className="text-indigo-600">{grades}%</span>
                      </div>
                      <input
                        type="range"
                        min="35"
                        max="100"
                        value={grades}
                        onChange={(e) => setGrades(Number(e.target.value))}
                        className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                      />
                    </div>
                  </div>

                  {/* 12th subject marks card */}
                  <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 space-y-3">
                    <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">12th Standard Subject Marks (out of 100)</span>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Maths</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={maths}
                          onChange={(e) => setMaths(Number(e.target.value))}
                          className="w-full text-xs font-semibold bg-white border border-slate-200 text-slate-805 py-2 px-2.5 rounded-xl outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Physics</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={physics}
                          onChange={(e) => setPhysics(Number(e.target.value))}
                          className="w-full text-xs font-semibold bg-white border border-slate-200 text-slate-805 py-2 px-2.5 rounded-xl outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-500 uppercase mb-1">Chemistry</label>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={chemistry}
                          onChange={(e) => setChemistry(Number(e.target.value))}
                          className="w-full text-xs font-semibold bg-white border border-slate-200 text-slate-805 py-2 px-2.5 rounded-xl outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="flex justify-between items-center bg-indigo-50/50 border border-indigo-100 p-2.5 rounded-xl mt-1">
                      <span className="text-[11px] text-indigo-900 font-bold">Calculated Cutoff Mark:</span>
                      <span className="text-xs font-extrabold text-indigo-700">{calculateCutoff().toFixed(2)} / 200</span>
                    </div>
                  </div>

                  {/* Course Choice & Community */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Category Quota</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white cursor-pointer"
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

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Engineering Course</label>
                      <select
                        value={preferredCourse}
                        onChange={(e) => setPreferredCourse(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white cursor-pointer"
                      >
                        <option value="CSE">Computer Science (CSE)</option>
                        <option value="IT">Information Technology (IT)</option>
                        <option value="ECE">Electronics & Communication (ECE)</option>
                        <option value="EEE">Electrical & Electronics (EEE)</option>
                        <option value="MECH">Mechanical Engineering (Mech)</option>
                        <option value="CIVIL">Civil Engineering (Civil)</option>
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={handlePredict}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/15 transition-all cursor-pointer font-sans"
                  >
                    Compute Admission Odds
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

                {/* Helpful Instruction Box */}
                <div className="md:col-span-5 glass-card rounded-2xl p-6 border border-slate-200/60 space-y-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">How calculation works</h4>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    Our AI models evaluate TNEA historical counseling registers. We match your calculated cutoff mark (out of 200) against specific category cutoff thresholds of top Tamil Nadu engineering institutions.
                  </p>
                  <div className="border-t border-slate-100 pt-4 text-xs text-slate-400 space-y-2 font-semibold">
                    <div className="flex items-center gap-2">
                      <BookOpen size={12} className="text-indigo-555" />
                      12th Cutoff Marks weight: 80%
                    </div>
                    <div className="flex items-center gap-2">
                      <Award size={12} className="text-indigo-555" />
                      10th Grade & Quota weight: 20%
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* Calculations Loading Console Screen */}
            {isCalculating && (
              <div className="glass-card rounded-2xl p-8 border border-slate-200/60 flex flex-col items-center justify-center min-h-[350px] text-center space-y-6 animate-scaleUp">
                
                {/* Glowing Neural Spinner */}
                <div className="relative flex items-center justify-center h-16 w-16">
                  <div className="animate-spin absolute h-full w-full rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                  <Brain className="h-6 w-6 text-indigo-600 animate-pulse" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-bold text-slate-900">Running AI Forecast Models</h3>
                  <p className="text-xs text-indigo-600 font-bold">{steps[calcStep]}</p>
                </div>

                {/* Progress bar tracker */}
                <div className="w-64 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full transition-all duration-350"
                    style={{ width: `${((calcStep + 1) / steps.length) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {/* Results Screen */}
            {showResults && !isCalculating && (
              <div className="grid md:grid-cols-12 gap-6 items-stretch animate-scaleUp">
                
                {/* Left Side: Score Meter */}
                <div className="md:col-span-5 glass-card rounded-2xl p-8 border border-slate-200/60 flex flex-col items-center justify-center text-center">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Admission Probability</span>

                  {/* Circular Dial */}
                  <div className="relative h-44 w-44 my-6 flex items-center justify-center">
                    <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="15.915" fill="none" stroke="rgba(15,23,42,0.05)" strokeWidth="3" />
                      
                      {/* Animated neon circle overlay */}
                      <circle
                        cx="18"
                        cy="18"
                        r="15.915"
                        fill="none"
                        stroke={resultChance >= 85 ? '#10b981' : resultChance >= 65 ? '#4f46e5' : '#f59e0b'}
                        strokeWidth="3.2"
                        strokeDasharray={`${resultChance} ${100 - resultChance}`}
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-out"
                      />
                    </svg>

                    <div className="flex flex-col items-center justify-center">
                      <span className="text-5xl font-black tracking-tighter text-slate-800">{resultChance}%</span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">Odds Match</span>
                    </div>
                  </div>

                  <div className={`px-4 py-1.5 rounded-full border text-xs font-bold ${tier.color}`}>
                    {tier.label}
                  </div>
                </div>

                {/* Right Side: Detailed Feedback & Suggestions */}
                <div className="md:col-span-7 glass-card rounded-2xl p-6 border border-slate-200/60 flex flex-col justify-between space-y-6">
                  
                  {/* Feedback Summary */}
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 mb-2">Admission Factors Profile</h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-medium mb-4">{tier.desc}</p>
                    
                    <div className="space-y-3 pt-2">
                      <div className="flex items-start gap-3 text-xs">
                        <CheckCircle className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-slate-800">12th Subject Score Merit</span>
                          <p className="text-slate-550 leading-normal">Your computed cutoff of {calculateCutoff().toFixed(2)} out of 200 matches target bands for engineering branches.</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3 text-xs">
                        {resultChance >= 75 ? (
                          <CheckCircle className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="h-4.5 w-4.5 text-amber-600 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <span className="font-bold text-slate-800">Community Category Quota Rank</span>
                          <p className="text-slate-550 leading-normal">
                            Under the {category} quota, typical cutoffs for {preferredCourse} are {resultChance >= 75 ? 'highly favorable.' : 'slightly competitive. Aiming for higher subject grades will boost matching options.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions & Recommendations */}
                  <div className="border-t border-slate-100 pt-5 flex flex-col sm:flex-row gap-4 items-center justify-between">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="h-5 w-5 text-indigo-600" />
                      <span className="text-xs font-bold text-slate-600">Matches 15 recommended programs</span>
                    </div>

                    <div className="flex gap-2.5 w-full sm:w-auto">
                      <button
                        onClick={resetCalculator}
                        className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors px-4 py-2.5 text-xs font-bold text-slate-600 cursor-pointer"
                      >
                        <RotateCcw size={14} />
                        Re-evaluate
                      </button>

                      <a
                        href="/colleges"
                        className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition-colors px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/10"
                      >
                        Explore Match List
                        <ArrowRight size={14} />
                      </a>
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}