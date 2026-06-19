// app/analytics/page.tsx

'use client';

import Sidebar from '@/components/Sidebar';
import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import {
  TrendingUp,
  Award,
  Sliders,
  Sparkles,
  Building,
  Users,
  Brain,
  HelpCircle
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

interface AnalyticsData {
  student_analytics: {
    admissions_by_course: { name: string; value: number }[];
    admissions_by_state: { name: string; value: number }[];
    student_growth: { name: string; count: number }[];
  };
  college_analytics: {
    popular_colleges: { name: string; count: number }[];
    highest_demand_courses: { name: string; count: number }[];
    admission_success_rate: { name: string; rate: number }[];
  };
  ml_analytics: {
    model_name: string;
    r2_score: number;
    mae: number;
    feature_importance: { name: string; value: number }[];
    prediction_trends: { name: string; count: number }[];
  };
}

export default function AnalyticsPage() {
  const { authenticatedFetch, role } = useAuth();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await authenticatedFetch('http://localhost:8000/api/analytics/dashboard');
        if (response.ok) {
          const resJson = await response.json();
          setData(resJson);
        }
      } catch (err) {
        console.error('Failed to fetch analytics dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const COLORS = ['#4f46e5', '#6366f1', '#8b5cf6', '#a78bfa', '#ec4899', '#f43f5e', '#f59e0b'];

  if (!mounted) {
    return (
      <div className="flex bg-slate-50 min-h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="flex bg-slate-50 min-h-screen text-slate-800 font-sans">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-650"></div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Assembling Counselor Analytics...
            </p>
          </div>
        </div>
      </div>
    );
  }

  const { student_analytics, college_analytics, ml_analytics } = data;

  return (
    <div className="flex bg-slate-50 min-h-screen text-slate-800 font-sans">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/70 p-6 backdrop-blur-md">
          <div>
            <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Sliders className="h-5.5 w-5.5 text-indigo-600" />
              AdmitAI Interactive Analytics Dashboard
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 font-sans">
                Real-time
              </span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">Verify counseling choice aggregates, popular programs demand curves, and ML model precision indices</p>
          </div>
        </header>

        {/* Analytics Body */}
        <main className="flex-1 p-6 space-y-6 overflow-y-auto">
          {/* Top Quick Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card rounded-2xl p-6 border border-slate-200/60 flex items-center gap-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Student Registrations</span>
                <span className="text-2xl font-black text-slate-900 leading-tight">1,500</span>
                <span className="text-[10px] text-emerald-600 font-bold block mt-0.5">↑ 18.5% Growth</span>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6 border border-slate-200/60 flex items-center gap-4">
              <div className="p-3 bg-violet-50 text-violet-600 rounded-xl">
                <Building className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Seeded Colleges Directory</span>
                <span className="text-2xl font-black text-slate-900 leading-tight">{college_analytics.popular_colleges.length} Premium</span>
                <span className="text-[10px] text-slate-400 font-bold block mt-0.5">TNEA Approved Catalog</span>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-6 border border-slate-200/60 flex items-center gap-4">
              <div className="p-3 bg-emerald-50 text-emerald-650 rounded-xl">
                <Brain className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">ML Forecasting Pipeline</span>
                <span className="text-2xl font-black text-slate-900 leading-tight">{ml_analytics.model_name.split(' ')[0]}</span>
                <span className="text-[10px] text-emerald-650 font-bold block mt-0.5">R² Accuracy: {(ml_analytics.r2_score * 100).toFixed(2)}%</span>
              </div>
            </div>
          </div>

          {/* Section 1: Student Analytics */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest border-b pb-2">Student & Counseling Demographics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Admissions by Course */}
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60 space-y-4 h-[300px] flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-xs">Admissions Choice by Course</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Engineering department selections index</p>
                </div>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={student_analytics.admissions_by_course} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Admissions by State */}
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60 space-y-4 h-[300px] flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-xs">Admissions by State Geographic</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Applicants native location distribution</p>
                </div>
                <div className="h-44 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={student_analytics.admissions_by_state}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {student_analytics.admissions_by_state.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Legend verticalAlign="bottom" height={36} iconSize={10} wrapperStyle={{ fontSize: '9px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Student Growth */}
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60 space-y-4 h-[300px] flex flex-col justify-between md:col-span-2 lg:col-span-1">
                <div>
                  <h4 className="font-bold text-slate-900 text-xs">Student Registration Growth</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Monthly active candidates registration count</p>
                </div>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={student_analytics.student_growth} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Area type="monotone" dataKey="count" stroke="#6366f1" fillOpacity={0.1} fill="url(#colorGrowth)" />
                      <defs>
                        <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: College Analytics */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest border-b pb-2">College Demand & Seat Allotment Metrics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Popular Colleges */}
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60 space-y-4 h-[300px] flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-xs">Most Popular Institutions</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Highest preferred choice colleges counts</p>
                </div>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={college_analytics.popular_colleges} layout="vertical" margin={{ top: 5, right: 5, left: 10, bottom: 5 }}>
                      <XAxis type="number" stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={7} tickLine={false} width={85} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Highest Demand Courses */}
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60 space-y-4 h-[300px] flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-xs">Highest Demand Branch Courses</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Departmental popularity and locks distribution</p>
                </div>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={college_analytics.highest_demand_courses} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={7} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Bar dataKey="count" fill="#a78bfa" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Admission Success Rate */}
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60 space-y-4 h-[300px] flex flex-col justify-between md:col-span-2 lg:col-span-1">
                <div>
                  <h4 className="font-bold text-slate-900 text-xs">Counselling Seat Allotment Rate</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Admission success and confirm percent rate</p>
                </div>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={college_analytics.admission_success_rate} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={7} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} domain={[50, 100]} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Area type="monotone" dataKey="rate" stroke="#ec4899" fillOpacity={0.1} fill="url(#colorRate)" />
                      <defs>
                        <linearGradient id="colorRate" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ec4899" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Machine Learning Analytics */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase text-slate-400 tracking-widest border-b pb-2">AI Forecasting & Model Analytics</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Feature Importance */}
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60 space-y-4 h-[300px] flex flex-col justify-between md:col-span-2">
                <div>
                  <h4 className="font-bold text-slate-900 text-xs">Model Feature Importance Weight</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Coefficient variables impacting admission chance percentage</p>
                </div>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ml_analytics.feature_importance} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Bar dataKey="value" fill="#ec4899" radius={[4, 4, 0, 0]}>
                        {ml_analytics.feature_importance.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Prediction Trends */}
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60 space-y-4 h-[300px] flex flex-col justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-xs">Prediction Queries Trend</h4>
                  <p className="text-[10px] text-slate-400 font-medium">Weekly AI prediction queries requested by users</p>
                </div>
                <div className="h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={ml_analytics.prediction_trends} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                      <Line type="monotone" dataKey="count" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
