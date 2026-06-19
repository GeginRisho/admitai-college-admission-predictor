// app/reports/page.tsx

'use client';

import Sidebar from '@/components/Sidebar';
import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import {
  FileText,
  Download,
  Sparkles,
  CheckCircle,
  Printer,
  ShieldCheck,
} from 'lucide-react';

export default function ReportsPage() {
  const { role, authenticatedFetch } = useAuth();
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadStep, setDownloadStep] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  
  // Loaded TNEA profile data
  const [profile, setProfile] = useState({
    name: 'Alex Chen',
    tenth: '92',
    twelfth: '88',
    cutoff: '185.00',
    category: 'BC',
    course: 'CSE',
    college: 'PSG College of Technology',
    location: 'Coimbatore'
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await authenticatedFetch('http://localhost:8000/api/student/profile');
        if (response.ok) {
          const data = await response.json();
          if (data) {
            setProfile({
              name: localStorage.getItem('student_name') || 'Alex Chen',
              tenth: String(data.tenth_percentage ?? 92),
              twelfth: String(data.twelfth_percentage ?? 88),
              cutoff: String((data.cutoff ?? 180.0).toFixed(2)),
              category: data.category ?? 'BC',
              course: data.course_preference ?? 'CSE',
              college: data.preferred_college ?? 'PSG College of Technology',
              location: data.location_preference ?? 'Coimbatore'
            });
          }
        }
      } catch (err) {
        console.error('Failed to load profile for reports page:', err);
      }
    };
    loadProfile();
  }, []);

  const compilationSteps = [
    'Aggregating student profile registers...',
    'Rendering predictive admissions chance timelines...',
    'Compiling safety vs reach matching index tables...',
    'Generating cryptographically signed guidance seal...',
    'Exporting PDF document pages...',
  ];

  const handleDownload = async () => {
    setIsDownloading(true);
    setDownloadStep(0);
    setShowSuccess(false);

    // Fetch PDF in parallel
    let pdfBlob: Blob | null = null;
    try {
      const response = await authenticatedFetch('http://localhost:8000/api/reports/download');
      if (response.ok) {
        pdfBlob = await response.blob();
      } else {
        console.error('API response error on report download');
      }
    } catch (err) {
      console.error('Failed to fetch PDF blob:', err);
    }

    let stepIndex = 0;
    const interval = setInterval(() => {
      if (stepIndex < compilationSteps.length - 1) {
        stepIndex++;
        setDownloadStep(stepIndex);
      } else {
        clearInterval(interval);
        
        if (pdfBlob) {
          const url = window.URL.createObjectURL(pdfBlob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `AdmitAI_Report_${profile.name.replace(/ /g, '_')}.pdf`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 4000);
        } else {
          alert('Failed to generate report from backend service.');
        }
        setIsDownloading(false);
      }
    }, 500);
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
              <FileText className="h-5.5 w-5.5 text-indigo-600" />
              Reports & Analysis
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 font-sans">
                Role: {role}
              </span>
            </h1>
            <p className="text-xs text-slate-500">Generate, print and export analytical student profile profiles</p>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-6 overflow-y-auto space-y-6">
          <div className="max-w-4xl mx-auto space-y-6">
            
            {/* Top Toolbar panel */}
            <div className="glass-card rounded-2xl p-5 border border-slate-200/60 flex flex-col sm:flex-row items-center justify-between gap-4 animate-fadeIn">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-indigo-700" />
                  Guidance Summary Report
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 font-medium font-semibold">Updated: June 17, 2026 • Contains 4 verified college cutoffs matching profiles</p>
              </div>

              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  onClick={() => window.print()}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors px-4 py-2.5 text-xs font-bold text-slate-600 cursor-pointer"
                >
                  <Printer size={14} />
                  Print Preview
                </button>

                <button
                  onClick={handleDownload}
                  disabled={isDownloading}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition-all px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-600/10 disabled:opacity-50 cursor-pointer"
                >
                  <Download size={14} />
                  {isDownloading ? 'Compiling PDF...' : 'Download Report'}
                </button>
              </div>
            </div>

            {/* Notification alert states */}
            {isDownloading && (
              <div className="p-5 rounded-2xl border border-indigo-200 bg-indigo-50 text-center space-y-3 animate-scaleUp">
                <div className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-indigo-600" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span className="text-xs text-slate-800 font-bold">Generating document report...</span>
                </div>
                <p className="text-[11px] text-indigo-600 font-bold">{compilationSteps[downloadStep]}</p>
                <div className="w-48 h-1 bg-slate-200 rounded-full mx-auto overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all duration-350"
                    style={{ width: `${((downloadStep + 1) / compilationSteps.length) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {showSuccess && (
              <div className="p-4 rounded-xl border border-emerald-250 bg-emerald-50 text-center text-xs font-bold text-emerald-800 flex items-center justify-center gap-2 animate-fadeIn">
                <CheckCircle size={14} className="text-emerald-600" />
                Report downloaded successfully! Filename: AdmitAI_Report_Alex_Chen.pdf
              </div>
            )}

            {/* Printable Paper Document Sheet mockup (Restyled directly to elegant light sheet) */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-8 relative overflow-hidden shadow-md text-slate-600 print:bg-white print:text-slate-900 print:p-0 print:border-none print:shadow-none animate-fadeIn">
              
              {/* AdmitAI official header band */}
              <div className="flex items-center justify-between border-b-2 border-indigo-600/20 pb-6 mb-8">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500">
                    <FileText className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-black tracking-tight text-slate-900">
                      Admit<span className="text-indigo-600">AI</span> ANALYTICS
                    </h2>
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold">System Generated Guidance Dossier</span>
                  </div>
                </div>

                <div className="text-right text-xs">
                  <div className="font-bold text-slate-800">Dossier ID: #ADM-82041</div>
                  <div className="text-slate-400 text-[10px] font-semibold mt-0.5">Date Created: 17-06-2026</div>
                </div>
              </div>

              {/* Student Metadata Section */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 bg-slate-50 p-5 rounded-2xl border border-slate-200/60 mb-8 print:bg-slate-100 print:text-slate-900 print:border-slate-300">
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase font-bold tracking-wider mb-1">Student Name</span>
                  <span className="text-xs font-bold text-slate-800">{profile.name}</span>
                </div>
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase font-bold tracking-wider mb-1">10th / 12th Marks</span>
                  <span className="text-xs font-bold text-slate-800">{profile.tenth}% / {profile.twelfth}%</span>
                </div>
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase font-bold tracking-wider mb-1">TNEA Cutoff Mark</span>
                  <span className="text-xs font-bold text-slate-800">{profile.cutoff} / 200</span>
                </div>
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase font-bold tracking-wider mb-1">Community Category</span>
                  <span className="text-xs font-bold text-slate-800">{profile.category} Quota</span>
                </div>
              </div>

              {/* Document Section: Admission Probability Map */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-850 uppercase tracking-wider">1. Acceptance Probability Matrix</h4>
                
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[9px]">
                      <th className="py-2.5">Target Institution</th>
                      <th className="py-2.5">Admission Match Tier</th>
                      <th className="py-2.5 text-center">Probability Odds</th>
                      <th className="py-2.5 text-right">Tuition / year</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="py-3 font-semibold text-slate-800">PSG College of Technology</td>
                      <td className="py-3 text-emerald-600 font-bold uppercase tracking-wider text-[10px]">Safe Match</td>
                      <td className="py-3 text-center font-bold text-slate-800">92%</td>
                      <td className="py-3 text-right text-slate-700">$12,000</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-semibold text-slate-800">Thiagarajar College of Engineering</td>
                      <td className="py-3 text-emerald-600 font-bold uppercase tracking-wider text-[10px]">Safe Match</td>
                      <td className="py-3 text-center font-bold text-slate-800">89%</td>
                      <td className="py-3 text-right text-slate-700">$9,500</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-semibold text-slate-800">SSN College of Engineering</td>
                      <td className="py-3 text-indigo-600 font-bold uppercase tracking-wider text-[10px]">Target Match</td>
                      <td className="py-3 text-center font-bold text-slate-800">72%</td>
                      <td className="py-3 text-right text-slate-700">$18,000</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-semibold text-slate-800">VIT University Chennai</td>
                      <td className="py-3 text-amber-600 font-bold uppercase tracking-wider text-[10px]">Reach Match</td>
                      <td className="py-3 text-center font-bold text-slate-800">42%</td>
                      <td className="py-3 text-right text-slate-700">$28,000</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Document Section: AI Strategy recommendations */}
              <div className="space-y-3 pt-6 mt-6 border-t border-slate-200">
                <h4 className="text-xs font-bold text-slate-850 uppercase tracking-wider">2. Admissions Optimization Recommendations</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed font-semibold">
                  Based on statistical weight models, candidate {profile.name}'s profile contains excellent grade compatibility points (average score exceeds 85th percentile of target schools).
                </p>
                <ul className="list-disc list-inside text-[11px] text-slate-500 space-y-1.5 pl-1.5 font-semibold">
                  <li><strong className="text-slate-800">Cutoff Mark:</strong> Boost Mathematics subject score by 2.5 points to secure SSN College of Engineering matching thresholds.</li>
                  <li><strong className="text-slate-800">Course Preference:</strong> With a {profile.cutoff} cutoff, consider {profile.course} or ECE branches as target match streams.</li>
                </ul>
              </div>

              {/* Signatures & Stamps */}
              <div className="flex items-center justify-between border-t border-slate-200 pt-8 mt-10 text-xs text-slate-400">
                <div className="flex items-center gap-1.5 font-semibold">
                  <ShieldCheck size={14} className="text-indigo-600" />
                  <span>AdmitAI Verified System Dossier</span>
                </div>

                <div className="text-right">
                  <div className="font-bold italic text-slate-700">AdmitAI Recommendation Engine</div>
                  <div className="text-[9px] text-slate-400 uppercase tracking-widest font-bold mt-0.5">Verification Seal Signed</div>
                </div>
              </div>

            </div>

          </div>
        </main>
      </div>
    </div>
  );
}