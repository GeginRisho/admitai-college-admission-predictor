// app/profile/page.tsx

'use client';

import Sidebar from '@/components/Sidebar';
import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import {
  User,
  BookOpen,
  Award,
  Sliders,
  CheckCircle,
  Save,
  ShieldAlert,
  Sparkles,
  MapPin,
  DollarSign,
} from 'lucide-react';

export default function ProfilePage() {
  const { role, authenticatedFetch, user } = useAuth();
  const [activeTab, setActiveTab] = useState<'personal' | 'academic' | 'preferences'>('personal');
  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // Form Field States
  const [name, setName] = useState('Alex Chen');
  const [email, setEmail] = useState('alex.chen@example.com');
  const [phone, setPhone] = useState('+1 555-0199');
  const [city, setCity] = useState('Chennai');
  
  const [tenthGrade, setTenthGrade] = useState(92);
  const [twelfthGrade, setTwelfthGrade] = useState(88);
  const [maths, setMaths] = useState(90);
  const [physics, setPhysics] = useState(85);
  const [chemistry, setChemistry] = useState(85);
  const [category, setCategory] = useState('BC');

  const [preferredCourse, setPreferredCourse] = useState('CSE');
  const [preferredCollege, setPreferredCollege] = useState('PSG College of Technology');
  const [locationPreference, setLocationPreference] = useState('Coimbatore');

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
    const loadProfile = async () => {
      try {
        const response = await authenticatedFetch('http://localhost:8000/api/student/profile');
        if (response.ok) {
          const data = await response.json();
          if (data) {
            setTenthGrade(data.tenth_percentage ?? 92);
            setTwelfthGrade(data.twelfth_percentage ?? 88);
            setMaths(data.maths_marks ?? 90);
            setPhysics(data.physics_marks ?? 85);
            setChemistry(data.chemistry_marks ?? 85);
            setCategory(data.category ?? 'BC');
            setPreferredCourse(data.course_preference ?? 'CSE');
            setPreferredCollege(data.preferred_college ?? 'PSG College of Technology');
            setLocationPreference(data.location_preference ?? 'Coimbatore');
          }
        }
      } catch (err) {
        console.error('Failed to load profile from backend:', err);
      }
    };
    loadProfile();
  }, [user]);

  // Dynamically calculate completeness
  const calculateCompleteness = () => {
    const fields = [
      name, email, phone, city,
      tenthGrade, twelfthGrade, maths, physics, chemistry,
      category, preferredCourse, preferredCollege, locationPreference
    ];
    const filledFields = fields.filter(val => val !== '' && val !== null && val !== undefined);
    return Math.round((filledFields.length / fields.length) * 100);
  };

  const percentComplete = calculateCompleteness();

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setShowToast(false);

    const calculatedCutoff = maths + (physics / 2) + (chemistry / 2);

    try {
      const payload = {
        tenth_percentage: tenthGrade,
        twelfth_percentage: twelfthGrade,
        maths_marks: maths,
        physics_marks: physics,
        chemistry_marks: chemistry,
        category: category,
        course_preference: preferredCourse,
        location_preference: locationPreference,
        budget: 85000
      };

      const response = await authenticatedFetch('http://localhost:8000/api/student/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        localStorage.setItem('student_name', name);
        localStorage.setItem('student_10th', String(tenthGrade));
        localStorage.setItem('student_12th', String(twelfthGrade));
        localStorage.setItem('student_maths', String(maths));
        localStorage.setItem('student_physics', String(physics));
        localStorage.setItem('student_chemistry', String(chemistry));
        localStorage.setItem('student_cutoff', calculatedCutoff.toFixed(2));
        localStorage.setItem('student_category', category);
        localStorage.setItem('student_course', preferredCourse);
        localStorage.setItem('student_college', preferredCollege);
        localStorage.setItem('student_location', locationPreference);

        setShowToast(true);
        setTimeout(() => setShowToast(false), 3500);
      } else {
        const errData = await response.json();
        alert(errData.detail || 'Failed to save profile on backend.');
      }
    } catch (err) {
      console.error('Failed to save profile:', err);
      alert('Network error while saving profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex bg-slate-50 min-h-screen text-slate-800 font-sans">
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/70 p-6 backdrop-blur-md">
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <User className="h-5.5 w-5.5 text-indigo-600" />
              Student Profile Setup
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 font-sans">
                Role: {role}
              </span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">Edit academic metrics, preferences and check profile strength status</p>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-6 overflow-y-auto space-y-6">
          <div className="max-w-4xl mx-auto">
            
            {showToast && (
              <div className="mb-4 p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-center text-xs font-bold text-emerald-800 flex items-center justify-center gap-2 animate-fadeIn">
                <CheckCircle size={14} className="text-emerald-600" />
                Profile credentials saved successfully! Calculations refreshed.
              </div>
            )}

            <div className="grid md:grid-cols-12 gap-6 items-start">
              
              {/* Form inputs box */}
              <form onSubmit={handleSave} className="md:col-span-8 glass-card rounded-2xl p-6 border border-slate-200/60 space-y-6">
                
                {/* Tab selections bar */}
                <div className="flex border-b border-slate-100 gap-1 overflow-x-auto pb-1">
                  {[
                    { id: 'personal', text: 'Personal Details', icon: User },
                    { id: 'academic', text: 'Academics', icon: BookOpen },
                    { id: 'preferences', text: 'Preferences', icon: Sliders },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all border shrink-0 ${
                          activeTab === tab.id
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold'
                            : 'bg-transparent border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                        }`}
                      >
                        <Icon size={13} className="text-indigo-600" />
                        {tab.text}
                      </button>
                    );
                  })}
                </div>

                {/* Tab Content 1: Personal */}
                {activeTab === 'personal' && (
                  <div className="grid sm:grid-cols-2 gap-4 animate-fadeIn">
                    <div>
                      <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 px-4 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 px-4 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Contact Number</label>
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 px-4 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">City Location</label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 px-4 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                      />
                    </div>
                  </div>
                )}

                {/* Tab Content 2: Academic */}
                {activeTab === 'academic' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <div className="flex justify-between text-xs font-bold mb-2">
                          <span className="text-slate-500 font-semibold">10th Grade Percentage Score</span>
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
                          <span className="text-slate-500 font-semibold">12th Grade Percentage Score</span>
                          <span className="text-indigo-600">{twelfthGrade}%</span>
                        </div>
                        <input
                          type="range"
                          min="35"
                          max="100"
                          value={twelfthGrade}
                          onChange={(e) => setTwelfthGrade(Number(e.target.value))}
                          className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        />
                      </div>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-4 space-y-3">
                      <span className="block text-xs font-bold text-slate-700">12th Standard Subject Marks (out of 100)</span>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mathematics</label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={maths}
                            onChange={(e) => setMaths(Number(e.target.value))}
                            className="w-full text-xs font-semibold bg-white border border-slate-200 text-slate-800 py-2.5 px-3 rounded-xl outline-none focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Physics</label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={physics}
                            onChange={(e) => setPhysics(Number(e.target.value))}
                            className="w-full text-xs font-semibold bg-white border border-slate-200 text-slate-800 py-2.5 px-3 rounded-xl outline-none focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Chemistry</label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={chemistry}
                            onChange={(e) => setChemistry(Number(e.target.value))}
                            className="w-full text-xs font-semibold bg-white border border-slate-200 text-slate-800 py-2.5 px-3 rounded-xl outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between items-center bg-indigo-50 border border-indigo-150 p-3 rounded-xl">
                        <span className="text-xs text-indigo-900 font-bold">Computed TNEA Cutoff:</span>
                        <span className="text-sm font-extrabold text-indigo-700">{(maths + physics/2 + chemistry/2).toFixed(2)} / 200</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab Content 3: Preferences */}
                {activeTab === 'preferences' && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Community Category</label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 px-4 text-xs text-slate-855 outline-none focus:border-indigo-500 focus:bg-white cursor-pointer"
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
                        <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Preferred Course</label>
                        <select
                          value={preferredCourse}
                          onChange={(e) => setPreferredCourse(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 px-4 text-xs text-slate-855 outline-none focus:border-indigo-500 focus:bg-white cursor-pointer"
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

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Preferred College</label>
                        <select
                          value={preferredCollege}
                          onChange={(e) => setPreferredCollege(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 px-4 text-xs text-slate-855 outline-none focus:border-indigo-500 focus:bg-white cursor-pointer"
                        >
                          <option value="PSG College of Technology">PSG College of Technology</option>
                          <option value="SSN College of Engineering">SSN College of Engineering</option>
                          <option value="Thiagarajar College of Engineering">Thiagarajar College of Engineering</option>
                          <option value="VIT University Chennai">VIT University Chennai</option>
                          <option value="Anna University (MIT Campus)">Anna University (MIT Campus)</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Location Preference</label>
                        <select
                          value={locationPreference}
                          onChange={(e) => setLocationPreference(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 px-4 text-xs text-slate-855 outline-none focus:border-indigo-500 focus:bg-white cursor-pointer"
                        >
                          <option value="Chennai">Chennai</option>
                          <option value="Coimbatore">Coimbatore</option>
                          <option value="Madurai">Madurai</option>
                          <option value="Trichy">Trichy</option>
                          <option value="Salem">Salem</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* Footer Save Button */}
                <div className="border-t border-slate-100 pt-4 flex justify-end">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition-colors px-6 py-3 text-xs font-bold text-white shadow-md shadow-indigo-600/10 disabled:opacity-50 cursor-pointer"
                  >
                    {isSaving ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Saving Details...
                      </>
                    ) : (
                      <>
                        <Save size={14} />
                        Save Profile
                      </>
                    )}
                  </button>
                </div>

              </form>

              {/* Right panel: dynamic completeness indicator */}
              <div className="md:col-span-4 glass-card rounded-2xl p-6 border border-slate-200/60 flex flex-col items-center justify-between text-center space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Profile Strength</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5 font-medium">Calculated in real-time by checking form parameters filled</p>
                </div>

                {/* Circular Donut Gauge */}
                <div className="relative h-36 w-36 flex items-center justify-center">
                  <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15.915" fill="none" stroke="rgba(15,23,42,0.05)" strokeWidth="4.2" />
                    <circle
                      cx="18"
                      cy="18"
                      r="15.915"
                      fill="none"
                      stroke="#4f46e5"
                      strokeWidth="4.4"
                      strokeDasharray={`${percentComplete} ${100 - percentComplete}`}
                      strokeLinecap="round"
                      className="transition-all duration-500 ease-out"
                    />
                  </svg>
                  <div className="flex flex-col items-center justify-center">
                    <span className="text-3xl font-black text-slate-800">{percentComplete}%</span>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Metrics</span>
                  </div>
                </div>

                {/* Guidance warning box */}
                <div className="w-full text-xs text-left">
                  {percentComplete === 100 ? (
                    <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 flex items-start gap-2.5">
                      <CheckCircle className="h-4.5 w-4.5 shrink-0 mt-0.5 text-emerald-600" />
                      <div>
                        <span className="font-bold block">Maximum Profile Strength</span>
                        <p className="text-[10px] text-slate-500 mt-0.5 leading-normal">All details registered. AI forecast accuracy is currently maximized.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-800 flex items-start gap-2.5">
                      <Sparkles className="h-4.5 w-4.5 shrink-0 mt-0.5 text-indigo-600 animate-pulse" />
                      <div>
                        <span className="font-bold block">Incomplete Parameters</span>
                        <p className="text-[10px] text-slate-500 mt-0.5 leading-normal">Fill out all fields on all tabs to unlock maximum precision guidance models.</p>
                      </div>
                    </div>
                  )}
                </div>

              </div>

            </div>

          </div>
        </main>
      </div>
    </div>
  );
}