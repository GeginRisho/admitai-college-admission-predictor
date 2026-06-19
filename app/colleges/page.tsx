// app/colleges/page.tsx
'use client';

import Sidebar from '@/components/Sidebar';
import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import {
  Search,
  Filter,
  GraduationCap,
  MapPin,
  Sparkles,
  TrendingUp,
  X,
  BookOpen,
  Award,
} from 'lucide-react';

interface College {
  id: number;
  name: string;
  location: string;
  image: string;
  tuition: number;
  acceptanceRate: number;
  placementRate: number;
  matchTier: 'safe' | 'target' | 'reach';
  chance: number;
  topMajor: string;
  description: string;
  cutoffs: string;
  scholarships: string;
}

export default function CollegesPage() {
  const { role, authenticatedFetch } = useAuth();
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | 'safe' | 'target' | 'reach'>('all');
  const [maxBudget, setMaxBudget] = useState<number>(200000);

  // Modal State
  const [selectedCollege, setSelectedCollege] = useState<College | null>(null);

  useEffect(() => {
    const loadColleges = async () => {
      try {
        const response = await authenticatedFetch('http://localhost:8000/api/recommendations');
        if (response.ok) {
          const data = await response.json();
          const list: College[] = [];
          
          let idx = 0;
          ['safe', 'target', 'reach'].forEach((tier) => {
            if (data[tier]) {
              data[tier].forEach((item: any) => {
                idx++;
                list.push({
                  id: item.id,
                  name: item.name,
                  location: item.location + ', TN',
                  image: `/campus${(idx % 4) + 1}.png`,
                  tuition: item.fees,
                  acceptanceRate: Math.round(item.placement_percentage - 5),
                  placementRate: Math.round(item.placement_percentage),
                  matchTier: tier as any,
                  chance: Math.round(item.chance),
                  topMajor: item.available_courses.split(',')[0],
                  description: `${item.name} is accredited by ${item.accreditation}. Quota-specific cutoff is ${item.category_cutoff}.`,
                  cutoffs: `Category Cutoff: ${item.category_cutoff} / 200 (General: ${item.cutoff})`,
                  scholarships: `${item.college_type} Institution merit aids available.`
                });
              });
            }
          });
          
          setColleges(list);
        }
      } catch (err) {
        console.error('Failed to load colleges:', err);
      } finally {
        setLoading(false);
      }
    };
    loadColleges();
  }, []);

  const filteredColleges = colleges.filter((college) => {
    const matchesSearch = college.name.toLowerCase().includes(search.toLowerCase()) ||
                          college.topMajor.toLowerCase().includes(search.toLowerCase()) ||
                          college.location.toLowerCase().includes(search.toLowerCase());
    
    const matchesTier = tierFilter === 'all' ? true : college.matchTier === tierFilter;
    const matchesBudget = college.tuition <= maxBudget;

    return matchesSearch && matchesTier && matchesBudget;
  });

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'safe': return 'text-emerald-700 border-emerald-250 bg-emerald-50';
      case 'target': return 'text-indigo-700 border-indigo-200 bg-indigo-50';
      case 'reach': return 'text-amber-700 border-amber-200 bg-amber-50';
      default: return 'text-slate-500 border-slate-200 bg-slate-50';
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
              <GraduationCap className="h-5.5 w-5.5 text-indigo-600" />
              Recommended Colleges List
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 font-sans">
                Role: {role}
              </span>
            </h1>
            <p className="text-xs text-slate-500">Explore matching programs and cutoffs for Fall 2026</p>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-6 overflow-y-auto space-y-6">
          <div className="max-w-6xl mx-auto space-y-6">
            
            {/* Filter Bar Panel */}
            <div className="glass-card rounded-2xl p-5 border border-slate-200/60 space-y-4 animate-fadeIn">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                
                {/* Search Input */}
                <div className="relative w-full md:max-w-sm">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-405" />
                  <input
                    type="text"
                    placeholder="Search by college name, major, or city..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-4 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-colors"
                  />
                </div>

                {/* Tier Filter Tabs */}
                <div className="flex gap-1.5 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
                  {['all', 'safe', 'target', 'reach'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTierFilter(t as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize border shrink-0 transition-all cursor-pointer ${
                        tierFilter === t
                          ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-850 hover:bg-slate-100'
                      }`}
                    >
                      {t} Matches
                    </button>
                  ))}
                </div>

              </div>

              {/* Budget Limit Slider */}
              <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                  <Filter size={14} className="text-indigo-600" />
                  <span>Annual Tuition Budget Limit:</span>
                  <span className="text-slate-800 font-bold">₹{maxBudget.toLocaleString()} / year</span>
                </div>
                <input
                  type="range"
                  min="40000"
                  max="200000"
                  step="10000"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(Number(e.target.value))}
                  className="w-full sm:max-w-xs h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>
            </div>

            {/* Colleges Grid */}
            {loading ? (
              <div className="glass-card rounded-2xl p-12 border border-slate-200/60 text-center animate-fadeIn">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-3"></div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading Recommended Colleges...</p>
              </div>
            ) : filteredColleges.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-6 animate-fadeIn">
                {filteredColleges.map((college) => (
                  <div
                    key={college.id}
                    className="glass-card glass-card-hover rounded-2xl overflow-hidden border border-slate-200/60 flex flex-col"
                  >
                    {/* College Campus Photo */}
                    <div className="relative h-44 w-full bg-slate-100">
                      <img
                        src={college.image}
                        alt={college.name}
                        className="h-full w-full object-cover opacity-95"
                      />
                      
                      {/* Match Tier Overlay Tag */}
                      <span className={`absolute top-4 right-4 text-[10px] font-bold px-3 py-1.5 rounded-full border shadow-sm ${getTierColor(college.matchTier)}`}>
                        {college.matchTier.toUpperCase()} MATCH ({college.chance}%)
                      </span>
                    </div>

                    {/* Card details */}
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1 text-[10px] text-slate-405 font-bold uppercase tracking-wider">
                          <MapPin size={10} className="text-slate-400" />
                          {college.location}
                        </div>
                        <h3 className="text-lg font-bold text-slate-800 tracking-tight">{college.name}</h3>
                        <p className="text-xs text-slate-500 font-medium leading-relaxed line-clamp-2">{college.description}</p>
                      </div>

                      {/* Spec Grid */}
                      <div className="grid grid-cols-3 gap-2 border-y border-slate-100 py-3 text-center">
                        <div>
                          <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Tuition</span>
                          <span className="text-sm font-bold text-slate-700">₹{college.tuition.toLocaleString()}/yr</span>
                        </div>
                        <div>
                          <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Acceptance</span>
                          <span className="text-sm font-bold text-slate-700">{college.acceptanceRate}%</span>
                        </div>
                        <div>
                          <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Placement</span>
                          <span className="text-sm font-bold text-slate-700">{college.placementRate}%</span>
                        </div>
                      </div>

                      {/* Action */}
                      <div className="flex items-center justify-between gap-4 pt-1">
                        <span className="text-[11px] font-bold text-indigo-600 flex items-center gap-1">
                          <BookOpen size={12} className="shrink-0" />
                          {college.topMajor}
                        </span>

                        <button
                          onClick={() => setSelectedCollege(college)}
                          className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-colors text-xs font-bold text-slate-700 cursor-pointer"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-card rounded-2xl p-12 border border-slate-200/60 text-center animate-fadeIn">
                <span className="text-slate-400 block mb-2 font-bold">No Matching Colleges Found</span>
                <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto">Try resetting filters or raising the annual tuition budget limit slider to search broader matches.</p>
              </div>
            )}

          </div>
        </main>
      </div>

      {/* College Detail Modal Overlay */}
      {selectedCollege && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="relative max-w-lg w-full rounded-3xl border border-slate-200 bg-white p-6 overflow-hidden shadow-2xl animate-scaleUp">
            
            {/* Header image with close button */}
            <div className="relative h-48 w-full bg-slate-100 -mx-6 -mt-6 mb-6">
              <img
                src={selectedCollege.image}
                alt={selectedCollege.name}
                className="h-full w-full object-cover"
              />
              <button
                onClick={() => setSelectedCollege(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-slate-900/80 border border-white/10 text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>

              {/* Title overlay */}
              <div className="absolute bottom-4 left-6 right-6">
                <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full border mb-1.5 ${getTierColor(selectedCollege.matchTier)}`}>
                  {selectedCollege.matchTier.toUpperCase()} MATCH
                </span>
                <h2 className="text-xl font-bold text-white drop-shadow-md leading-tight">{selectedCollege.name}</h2>
              </div>
            </div>

            {/* Details Content */}
            <div className="space-y-4 text-slate-700">
              <div className="flex items-center gap-1.5 text-xs text-slate-405 font-bold uppercase tracking-wider">
                <MapPin size={12} className="text-indigo-600" />
                {selectedCollege.location}
              </div>

              <p className="text-xs text-slate-500 leading-relaxed font-medium">{selectedCollege.description}</p>

              {/* Requirements & Info blocks */}
              <div className="space-y-2.5 pt-2">
                <div className="flex gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs items-start">
                  <TrendingUp className="h-4.5 w-4.5 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-800">Cutoff History Standards</span>
                    <p className="text-slate-500 font-medium mt-0.5 leading-normal">{selectedCollege.cutoffs}</p>
                  </div>
                </div>

                <div className="flex gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs items-start">
                  <Award className="h-4.5 w-4.5 text-indigo-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-slate-800">Scholarships & Financial Aid</span>
                    <p className="text-slate-500 font-medium mt-0.5 leading-normal">{selectedCollege.scholarships}</p>
                  </div>
                </div>
              </div>

              {/* Footer action button */}
              <div className="border-t border-slate-100 pt-4 mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setSelectedCollege(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                >
                  Close Explorer
                </button>
                <a
                  href="/predictions"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition-colors"
                >
                  Run Custom Predictor
                </a>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}