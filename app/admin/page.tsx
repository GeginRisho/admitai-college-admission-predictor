// app/admin/page.tsx

'use client';

import Sidebar from '@/components/Sidebar';
import { useState, useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { useRouter } from 'next/navigation';
import {
  Users,
  GraduationCap,
  Sliders,
  TrendingUp,
  Award,
  CheckCircle,
  Search,
  Plus,
  Database,
  FileText,
  Zap,
  X,
  FileSpreadsheet,
  AlertTriangle,
  Check,
  Building,
  Sparkles,
  BookOpen
} from 'lucide-react';

interface Student {
  id: number;
  name: string;
  email: string;
  tenthPercentage: number;
  twelfthPercentage: number;
  maths: number;
  physics: number;
  chemistry: number;
  cutoff: number;
  community: 'OC' | 'BC' | 'BCM' | 'MBC' | 'SC' | 'SCA' | 'ST';
  preferredCourse: string;
  preferredCollege: string;
  locationPreference: string;
  completeness: number;
  verificationStatus: 'Awaiting' | 'Verified' | 'Flagged';
}

interface Application {
  id: number;
  studentName: string;
  collegeName: string;
  course: string;
  studentCutoff: number;
  collegeCutoff: number;
  chance: number;
  status: 'Pending' | 'Approved' | 'Rejected';
  appliedDate: string;
}

interface CollegeData {
  id: number;
  name: string;
  location: string;
  cutoffOC: number;
  cutoffBC: number;
  cutoffBCM: number;
  cutoffMBC: number;
  cutoffSC: number;
  cutoffSCA: number;
  cutoffST: number;
  tuition: number;
  topMajor: string;
}

interface CourseData {
  id: number;
  name: string;
  eligibility: string;
  fees: number;
  duration: number;
  department: string;
}

interface SeatMatrix {
  id: number;
  collegeName: string;
  courseName: string;
  intake: number;
  filled: number;
  vacant: number;
}

export default function AdminPage() {
  const { role, authenticatedFetch } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'verification' | 'colleges' | 'courses' | 'applications' | 'seats' | 'reports' | 'notifications'>('verification');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Data Collections States
  const [studentsList, setStudentsList] = useState<Student[]>([]);
  const [colleges, setColleges] = useState<CollegeData[]>([]);
  const [courses, setCourses] = useState<CourseData[]>([]);
  const [seatMatrix, setSeatMatrix] = useState<SeatMatrix[]>([]);
  const [applications, setApplications] = useState<Application[]>([
    { id: 1, studentName: 'Alex Chen', collegeName: 'PSG College of Technology', course: 'Computer Science & Engineering (CSE)', studentCutoff: 180.0, collegeCutoff: 194.0, chance: 35, status: 'Pending', appliedDate: '2026-06-12' },
    { id: 2, studentName: 'Priya Sharma', collegeName: 'SSN College of Engineering', course: 'Computer Science & Engineering (CSE)', studentCutoff: 193.5, collegeCutoff: 195.5, chance: 85, status: 'Approved', appliedDate: '2026-06-10' },
    { id: 3, studentName: 'Vikram Das', collegeName: 'Thiagarajar College of Engineering', course: 'Electronics & Communication (ECE)', studentCutoff: 166.0, collegeCutoff: 178.0, chance: 90, status: 'Approved', appliedDate: '2026-06-14' },
    { id: 4, studentName: 'Kavya Reddy', collegeName: 'Coimbatore Institute of Technology', course: 'Information Technology (IT)', studentCutoff: 172.0, collegeCutoff: 189.0, chance: 15, status: 'Rejected', appliedDate: '2026-06-08' },
    { id: 5, studentName: 'Rohan Sen', collegeName: 'SSN College of Engineering', course: 'Computer Science & Engineering (CSE)', studentCutoff: 186.0, collegeCutoff: 191.0, chance: 60, status: 'Pending', appliedDate: '2026-06-15' },
  ]);
  const [recommendationRules, setRecommendationRules] = useState([
    { id: 1, title: 'SSN Merit Counseling Waiver', type: 'scholarship', criteria: 'Cutoff >= 195.0 & Category = OC', desc: 'Prompts top rankers for fee concessions under choice counseling.', active: true },
    { id: 2, title: 'CSE Alternative Core Track', type: 'major_shift', criteria: 'Cutoff < 185.0 & Category = BC', desc: 'Recommends Information Technology (IT) or Electronics & Communication (ECE) pathways.', active: true },
  ]);

  // Student Search/Filter States
  const [studentSearch, setStudentSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  // Application Filter States
  const [appSearch, setAppSearch] = useState('');
  const [appFilterStatus, setAppFilterStatus] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('All');

  // New College Modal State
  const [showAddCollege, setShowAddCollege] = useState(false);
  const [newCollegeName, setNewCollegeName] = useState('');
  const [newCollegeLoc, setNewCollegeLoc] = useState('');
  const [newCollegeMajor, setNewCollegeMajor] = useState('');
  const [newCollegeTuition, setNewCollegeTuition] = useState(75000);
  
  // Cutoffs for new college
  const [newCutoffOC, setNewCutoffOC] = useState(190);
  const [newCutoffBC, setNewCutoffBC] = useState(185);
  const [newCutoffMBC, setNewCutoffMBC] = useState(184);
  const [newCutoffSC, setNewCutoffSC] = useState(170);

  // Edit College State
  const [editingCollege, setEditingCollege] = useState<CollegeData | null>(null);

  // New Course Modal State
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [courseSearch, setCourseSearch] = useState('');
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseEligibility, setNewCourseEligibility] = useState('HSC Pass with PCM >= 50%');
  const [newCourseFees, setNewCourseFees] = useState(85000);
  const [newCourseDuration, setNewCourseDuration] = useState(4);
  const [newCourseDept, setNewCourseDept] = useState('Computer Science');
  
  // Edit Course State
  const [editingCourse, setEditingCourse] = useState<CourseData | null>(null);

  // Recommendation Rule State
  const [recTitle, setRecTitle] = useState('');
  const [recCutoffMin, setRecCutoffMin] = useState(180);
  const [recCategory, setRecCategory] = useState('BC');
  const [recDesc, setRecDesc] = useState('');

  // Fetch all database entities on load
  const loadBackendData = async () => {
    try {
      // 1. Fetch Student Profiles
      const studRes = await authenticatedFetch('http://localhost:8000/api/admin/student-profiles');
      if (studRes.ok) {
        const studData = await studRes.json();
        setStudentsList(studData);
      }

      // 2. Fetch Colleges
      const colRes = await authenticatedFetch('http://localhost:8000/api/colleges');
      if (colRes.ok) {
        const colData = await colRes.json();
        const mappedCol = colData.map((c: any) => ({
          id: c.id,
          name: c.name,
          location: c.location,
          cutoffOC: c.cutoff_oc || c.cutoff,
          cutoffBC: c.cutoff_bc || c.cutoff,
          cutoffBCM: c.cutoff_bcm || c.cutoff,
          cutoffMBC: c.cutoff_mbc || c.cutoff,
          cutoffSC: c.cutoff_sc || c.cutoff,
          cutoffSCA: c.cutoff_sca || c.cutoff,
          cutoffST: c.cutoff_st || c.cutoff,
          tuition: c.fees,
          topMajor: c.available_courses.split(',')[0] || 'Computer Science & Engineering (CSE)'
        }));
        setColleges(mappedCol);

        // Dynamically build seat matrices based on seeded colleges
        const initialSeats: SeatMatrix[] = [];
        colData.forEach((c: any, index: number) => {
          const coursesList = c.available_courses.split(',').map((x: string) => x.trim());
          coursesList.forEach((course: string, subIdx: number) => {
            // Seed dynamic filled / intake numbers for display
            const intake = 120;
            const filled = Math.floor(Math.random() * 30) + 85; // mock active load
            initialSeats.push({
              id: (index * 100) + subIdx,
              collegeName: c.name,
              courseName: course,
              intake: intake,
              filled: filled,
              vacant: intake - filled
            });
          });
        });
        setSeatMatrix(initialSeats);
      }

      // 3. Fetch Courses
      const courseRes = await authenticatedFetch('http://localhost:8000/api/courses');
      if (courseRes.ok) {
        const courseData = await courseRes.json();
        setCourses(courseData);
      }
    } catch (err) {
      console.error('Error loading admin panel backend data:', err);
    }
  };

  useEffect(() => {
    if (role === 'SUPER_ADMIN' || role === 'ADMIN') {
      loadBackendData();
    }
  }, [role]);

  // Local RBAC Route Check
  useEffect(() => {
    if (role === 'STUDENT') {
      router.push('/dashboard');
    }
  }, [role, router]);

  // Hash selection effect
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const handleHashChange = () => {
        const hash = window.location.hash;
        if (hash === '#database-design') {
          setActiveTab('reports');
          setTimeout(() => {
            const el = document.getElementById('database-design');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 200);
        } else if (hash === '#seats') {
          setActiveTab('seats');
          setTimeout(() => {
            const el = document.getElementById('seats');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 200);
        } else if (hash === '#verification' || !hash) {
          setActiveTab('verification');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      };
      handleHashChange();
      window.addEventListener('hashchange', handleHashChange);
      return () => window.removeEventListener('hashchange', handleHashChange);
    }
  }, []);

  // ----------------------------------------------------
  // Action Handlers
  // ----------------------------------------------------
  const handleVerifyStudentStatus = async (studentId: number, nextStatus: 'Verified' | 'Flagged') => {
    try {
      const res = await authenticatedFetch(`http://localhost:8000/api/admin/student-profiles/${studentId}/verify`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        setStudentsList(prev => prev.map(s => s.id === studentId ? { ...s, verificationStatus: nextStatus } : s));
        setSuccessMsg(`Student verification status updated to: ${nextStatus}`);
        setSelectedStudent(null);
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        const err = await res.json();
        alert(`Verification update failed: ${err.detail || 'Error'}`);
      }
    } catch (err) {
      console.error(err);
      alert('Network error updating verification status.');
    }
  };

  const handleAppStatusChange = (appId: number, nextStatus: 'Approved' | 'Rejected' | 'Pending') => {
    setApplications(applications.map(app => app.id === appId ? { ...app, status: nextStatus } : app));
    
    // Auto sync seat vacancies
    if (nextStatus === 'Approved') {
      const app = applications.find(x => x.id === appId);
      if (app) {
        setSeatMatrix(prev => prev.map(s => {
          if (s.collegeName === app.collegeName && s.courseName === app.course) {
            return { ...s, filled: s.filled + 1, vacant: s.vacant - 1 };
          }
          return s;
        }));
      }
    } else if (nextStatus === 'Rejected') {
      const app = applications.find(x => x.id === appId);
      if (app && app.status === 'Approved') {
        setSeatMatrix(prev => prev.map(s => {
          if (s.collegeName === app.collegeName && s.courseName === app.course) {
            return { ...s, filled: s.filled - 1, vacant: s.vacant + 1 };
          }
          return s;
        }));
      }
    }

    setSuccessMsg(`TNEA counseling seat allotment round updated.`);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleCutoffSliderChange = (collegeId: number, field: keyof CollegeData, value: number) => {
    setColleges(colleges.map(c => c.id === collegeId ? { ...c, [field]: value } : c));
  };

  const handleIntakeSliderChange = (matrixId: number, value: number) => {
    setSeatMatrix(seatMatrix.map(s => {
      if (s.id === matrixId) {
        const filled = Math.min(s.filled, value);
        return { ...s, intake: value, filled, vacant: value - filled };
      }
      return s;
    }));
  };

  const handleDeleteCollege = async (id: number) => {
    const cName = colleges.find(c => c.id === id)?.name;
    if (!window.confirm(`Are you sure you want to delete ${cName}?`)) return;
    try {
      const res = await authenticatedFetch(`http://localhost:8000/api/colleges/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setColleges(prev => prev.filter(c => c.id !== id));
        setSuccessMsg(`Deleted college profile: ${cName}`);
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        const err = await res.json();
        alert(`Delete college failed: ${err.detail || 'Error'}`);
      }
    } catch (err) {
      console.error(err);
      alert('Network error deleting college profile.');
    }
  };

  const handleAddCollegeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCollegeName || !newCollegeLoc || !newCollegeMajor) {
      alert('Please fill in name, location, and primary major.');
      return;
    }
    const payload = {
      name: newCollegeName,
      location: newCollegeLoc,
      state: "Tamil Nadu",
      district: newCollegeLoc.split(',')[0].trim(),
      fees: newCollegeTuition,
      cutoff: newCutoffOC,
      placement_percentage: 88.5,
      available_courses: newCollegeMajor,
      accreditation: "NAAC A",
      college_type: "Self-Financing",
      cutoff_oc: newCutoffOC,
      cutoff_bc: newCutoffBC,
      cutoff_bcm: 182.0,
      cutoff_mbc: newCutoffMBC,
      cutoff_sc: newCutoffSC,
      cutoff_sca: 165.0,
      cutoff_st: 160.0
    };

    try {
      const res = await authenticatedFetch('http://localhost:8000/api/colleges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const newCol = await res.json();
        const mappedCol: CollegeData = {
          id: newCol.id,
          name: newCol.name,
          location: newCol.location,
          cutoffOC: newCol.cutoff_oc || newCol.cutoff,
          cutoffBC: newCol.cutoff_bc || newCol.cutoff,
          cutoffBCM: newCol.cutoff_bcm || newCol.cutoff,
          cutoffMBC: newCol.cutoff_mbc || newCol.cutoff,
          cutoffSC: newCol.cutoff_sc || newCol.cutoff,
          cutoffSCA: newCol.cutoff_sca || newCol.cutoff,
          cutoffST: newCol.cutoff_st || newCol.cutoff,
          tuition: newCol.fees,
          topMajor: newCol.available_courses.split(',')[0]
        };
        setColleges(prev => [...prev, mappedCol]);

        // Inject into seat matrix
        const newSeat: SeatMatrix = {
          id: seatMatrix.length + 1000,
          collegeName: newCollegeName,
          courseName: newCollegeMajor,
          intake: 120,
          filled: 0,
          vacant: 120
        };
        setSeatMatrix(prev => [...prev, newSeat]);

        setShowAddCollege(false);
        setSuccessMsg(`Registered new college profile: ${newCollegeName}!`);
        setTimeout(() => setSuccessMsg(''), 3000);

        // Reset inputs
        setNewCollegeName('');
        setNewCollegeLoc('');
        setNewCollegeMajor('');
        setNewCutoffOC(190);
        setNewCutoffBC(185);
        setNewCutoffMBC(184);
        setNewCutoffSC(170);
        setNewCollegeTuition(75000);
      } else {
        const err = await res.json();
        alert(`Failed to add college: ${err.detail || 'Error'}`);
      }
    } catch (err) {
      console.error(err);
      alert('Network error adding college.');
    }
  };

  const handleEditCollegeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCollege) return;
    const payload = {
      name: editingCollege.name,
      location: editingCollege.location,
      state: "Tamil Nadu",
      district: editingCollege.location.split(',')[0].trim(),
      fees: editingCollege.tuition,
      cutoff: editingCollege.cutoffOC,
      placement_percentage: 88.5,
      available_courses: editingCollege.topMajor,
      accreditation: "NAAC A",
      college_type: "Self-Financing",
      cutoff_oc: editingCollege.cutoffOC,
      cutoff_bc: editingCollege.cutoffBC,
      cutoff_bcm: editingCollege.cutoffBCM || 182.0,
      cutoff_mbc: editingCollege.cutoffMBC,
      cutoff_sc: editingCollege.cutoffSC,
      cutoff_sca: editingCollege.cutoffSCA || 165.0,
      cutoff_st: editingCollege.cutoffST || 160.0
    };

    try {
      const res = await authenticatedFetch(`http://localhost:8000/api/colleges/${editingCollege.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const updated = await res.json();
        setColleges(prev => prev.map(c => c.id === updated.id ? {
          ...c,
          cutoffOC: updated.cutoff_oc || updated.cutoff,
          cutoffBC: updated.cutoff_bc || updated.cutoff,
          cutoffMBC: updated.cutoff_mbc || updated.cutoff,
          cutoffSC: updated.cutoff_sc || updated.cutoff
        } : c));
        setSuccessMsg(`Cutoff parameters updated for: ${editingCollege.name}`);
        setEditingCollege(null);
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        const err = await res.json();
        alert(`Failed to update parameters: ${err.detail || 'Error'}`);
      }
    } catch (err) {
      console.error(err);
      alert('Network error updating parameters.');
    }
  };

  // Course Management Handlers
  const handleAddCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseName || !newCourseEligibility || !newCourseDept) {
      alert('Please fill in course name, eligibility, and department.');
      return;
    }
    const payload = {
      name: newCourseName,
      eligibility: newCourseEligibility,
      fees: newCourseFees,
      duration: newCourseDuration,
      department: newCourseDept
    };

    try {
      const res = await authenticatedFetch('http://localhost:8000/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const newC = await res.json();
        setCourses(prev => [...prev, newC]);
        setShowAddCourse(false);
        setSuccessMsg(`Registered new course option: ${newCourseName}!`);
        setTimeout(() => setSuccessMsg(''), 3000);

        // Reset course inputs
        setNewCourseName('');
        setNewCourseEligibility('HSC Pass with PCM >= 50%');
        setNewCourseFees(85000);
        setNewCourseDuration(4);
        setNewCourseDept('Computer Science');
      } else {
        const err = await res.json();
        alert(`Failed to register course: ${err.detail || 'Error'}`);
      }
    } catch (err) {
      console.error(err);
      alert('Network error adding course.');
    }
  };

  const handleEditCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    const payload = {
      name: editingCourse.name,
      eligibility: editingCourse.eligibility,
      fees: editingCourse.fees,
      duration: editingCourse.duration,
      department: editingCourse.department
    };

    try {
      const res = await authenticatedFetch(`http://localhost:8000/api/courses/${editingCourse.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const updated = await res.json();
        setCourses(prev => prev.map(c => c.id === updated.id ? updated : c));
        setSuccessMsg(`Updated course catalog structure for: ${editingCourse.name}`);
        setEditingCourse(null);
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        const err = await res.json();
        alert(`Failed to update course: ${err.detail || 'Error'}`);
      }
    } catch (err) {
      console.error(err);
      alert('Network error updating course.');
    }
  };

  const handleDeleteCourse = async (id: number) => {
    const cName = courses.find(c => c.id === id)?.name;
    if (!window.confirm(`Are you sure you want to delete ${cName}?`)) return;
    try {
      const res = await authenticatedFetch(`http://localhost:8000/api/courses/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setCourses(prev => prev.filter(c => c.id !== id));
        setSuccessMsg(`Deleted course option: ${cName}`);
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        const err = await res.json();
        alert(`Failed to delete course: ${err.detail || 'Error'}`);
      }
    } catch (err) {
      console.error(err);
      alert('Network error deleting course catalog option.');
    }
  };

  const handleCreateRecRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recTitle || !recDesc) {
      alert('Please fill in title and rule details.');
      return;
    }
    const newRule = {
      id: recommendationRules.length + 1,
      title: recTitle,
      type: 'major_shift',
      criteria: `Cutoff >= ${recCutoffMin} & Category = ${recCategory}`,
      desc: recDesc,
      active: true,
    };
    setRecommendationRules([...recommendationRules, newRule]);
    setRecTitle('');
    setRecDesc('');
    setSuccessMsg(`Counselor recommendation rule deployed!`);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // Search filters
  const filteredStudents = studentsList.filter(s =>
    (s.name || '').toLowerCase().includes(studentSearch.toLowerCase()) ||
    (s.preferredCourse || '').toLowerCase().includes(studentSearch.toLowerCase()) ||
    (s.verificationStatus || '').toLowerCase().includes(studentSearch.toLowerCase())
  );

  const filteredApps = applications.filter(app => {
    const matchesSearch = app.studentName.toLowerCase().includes(appSearch.toLowerCase()) ||
                          app.collegeName.toLowerCase().includes(appSearch.toLowerCase()) ||
                          app.course.toLowerCase().includes(appSearch.toLowerCase());
    const matchesStatus = appFilterStatus === 'All' ? true : app.status === appFilterStatus;
    return matchesSearch && matchesStatus;
  });

  const filteredCourses = courses.filter(c =>
    (c.name || '').toLowerCase().includes(courseSearch.toLowerCase()) ||
    (c.department || '').toLowerCase().includes(courseSearch.toLowerCase())
  );

  if (role === 'STUDENT') {
    return (
      <div className="flex bg-slate-50 min-h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="flex bg-slate-50 min-h-screen text-slate-800 font-sans">
      <Sidebar />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header */}
        <header className="sticky top-0 z-30 flex flex-col border-b border-slate-200/80 bg-white/70 p-6 backdrop-blur-md gap-4 w-full max-w-full min-w-0">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="h-6 w-6 text-indigo-600" />
                AdmitAI Administration Terminal
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 font-sans">
                  Role: {role}
                </span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">Verify candidate profiles, monitor seat vacancy configurations, review round allocations, and configure notification alerts</p>
            </div>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex flex-wrap md:flex-nowrap gap-1.5 overflow-x-auto pb-2 border-t border-slate-100 pt-3 md:border-t-0 md:pt-0 w-full max-w-full">
            {[
              { id: 'verification', label: 'Student Verification', icon: Users },
              { id: 'colleges', label: 'College Management', icon: Sliders },
              { id: 'courses', label: 'Course Management', icon: BookOpen },
              { id: 'applications', label: 'Application Management', icon: FileSpreadsheet },
              { id: 'seats', label: 'Seat Management', icon: Building },
              { id: 'reports', label: 'Reports', icon: TrendingUp },
              { id: 'notifications', label: 'Notifications', icon: Award },
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all border shrink-0 cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm shadow-indigo-600/10'
                      : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  <Icon size={14} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </header>

        {/* Scrollable Main Area */}
        <main className="flex-1 p-6 space-y-6 overflow-y-auto">

          {successMsg && (
            <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-800 flex items-center gap-2.5 animate-fadeIn">
              <CheckCircle size={16} className="text-emerald-600" />
              {successMsg}
            </div>
          )}

          {/* ----------------------------------------------------
              VIEW 1: Student Verification
          ---------------------------------------------------- */}
          {activeTab === 'verification' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="relative w-full sm:max-w-xs">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by candidate name or status..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-4 text-xs text-slate-805 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-all"
                  />
                </div>
                
                <span className="text-xs text-slate-500 font-bold">
                  Showing {filteredStudents.length} of {studentsList.length} Registered Candidates
                </span>
              </div>

              {/* Table */}
              <div className="glass-card rounded-2xl border border-slate-200/60 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                        <th className="py-3.5 px-6">Candidate Info</th>
                        <th className="py-3.5 px-4 text-center">Calculated Cutoff</th>
                        <th className="py-3.5 px-4 text-center">Marks (M/P/C)</th>
                        <th className="py-3.5 px-4 text-center">Quota Group</th>
                        <th className="py-3.5 px-4 text-center">Uploaded Document</th>
                        <th className="py-3.5 px-4 text-center">Verification Status</th>
                        <th className="py-3.5 px-6 text-right">Verification Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredStudents.map(s => (
                        <tr key={s.id} className="hover:bg-slate-50/40 transition-colors">
                          <td className="py-4 px-6">
                            <span className="font-bold text-slate-900 block">{s.name}</span>
                            <span className="text-[10px] text-slate-400 font-semibold">{s.email}</span>
                          </td>
                          <td className="py-4 px-4 font-black text-center text-indigo-600 text-sm">{s.cutoff.toFixed(2)}</td>
                          <td className="py-4 px-4 text-center font-medium text-slate-600">
                            {s.maths} / {s.physics} / {s.chemistry}
                          </td>
                          <td className="py-4 px-4 text-center font-bold text-slate-700">{s.community}</td>
                          <td className="py-4 px-4 text-center">
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-indigo-650 hover:underline cursor-pointer">
                              <FileText size={12} /> marksheet_pdf
                            </span>
                          </td>
                          <td className="py-4 px-4 text-center">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                              s.verificationStatus === 'Verified'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                : s.verificationStatus === 'Flagged'
                                ? 'bg-rose-50 text-rose-700 border border-rose-100'
                                : 'bg-amber-50 text-amber-700 border border-amber-100'
                            }`}>
                              {s.verificationStatus}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <button
                              onClick={() => setSelectedStudent(s)}
                              className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                            >
                              Verify Marksheet
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------
              VIEW 2: College Management
          ---------------------------------------------------- */}
          {activeTab === 'colleges' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Engineering College Catalog</h3>
                  <p className="text-[10px] text-slate-500 font-medium">Add new colleges or modify category cutoffs bounds</p>
                </div>

                <button
                  onClick={() => setShowAddCollege(true)}
                  className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition-colors px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-indigo-600/10 cursor-pointer"
                >
                  <Plus size={14} />
                  Add College Profile
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {colleges.map(college => (
                  <div key={college.id} className="glass-card rounded-2xl p-6 border border-slate-200/60 space-y-4">
                    <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">{college.location}, TN</span>
                        <h4 className="font-bold text-slate-900 text-sm mt-0.5">{college.name}</h4>
                      </div>
                      <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full shrink-0">
                        {college.topMajor.split('(')[0]}
                      </span>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3.5 border border-slate-200/50 rounded-2xl">
                        <div>
                          <span className="text-slate-400 text-[9px] uppercase font-bold">OC Cutoff</span>
                          <span className="font-extrabold text-slate-800 block text-indigo-650 mt-0.5">{college.cutoffOC}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[9px] uppercase font-bold">BC Cutoff</span>
                          <span className="font-extrabold text-slate-800 block text-indigo-650 mt-0.5">{college.cutoffBC}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[9px] uppercase font-bold">MBC Cutoff</span>
                          <span className="font-extrabold text-slate-800 block text-indigo-650 mt-0.5">{college.cutoffMBC}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[9px] uppercase font-bold">SC Cutoff</span>
                          <span className="font-extrabold text-slate-800 block text-indigo-650 mt-0.5">{college.cutoffSC}</span>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                        <button
                          onClick={() => setEditingCollege(college)}
                          className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-[10px] font-bold text-slate-700 transition-colors cursor-pointer"
                        >
                          Modify Parameters
                        </button>
                        <button
                          onClick={() => handleDeleteCollege(college.id)}
                          className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-[10px] font-bold text-rose-700 transition-colors cursor-pointer border border-rose-150"
                        >
                          Delete College
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ----------------------------------------------------
              VIEW 7: Course Management
          ---------------------------------------------------- */}
          {activeTab === 'courses' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60 flex items-center justify-between gap-4">
                <div className="relative w-full sm:max-w-xs">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search courses or departments..."
                    value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-4 text-xs text-slate-805 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-all"
                  />
                </div>

                <button
                  onClick={() => {
                    setNewCourseName('');
                    setNewCourseEligibility('HSC Pass with PCM >= 50%');
                    setNewCourseFees(85000);
                    setNewCourseDuration(4);
                    setNewCourseDept('Computer Science');
                    setShowAddCourse(true);
                  }}
                  className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition-colors px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-indigo-600/10 cursor-pointer"
                >
                  <Plus size={14} />
                  Add Course Catalog
                </button>
              </div>

              {filteredCourses.length === 0 ? (
                <div className="glass-card rounded-2xl p-12 text-center text-slate-400 font-bold border border-slate-200/60">
                  No courses found in database catalog. Click Add Course to register one.
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {filteredCourses.map(course => (
                    <div key={course.id} className="glass-card rounded-2xl p-6 border border-slate-200/60 space-y-4">
                      <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                        <div>
                          <span className="text-[10px] text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider inline-block">
                            {course.department}
                          </span>
                          <h4 className="font-bold text-slate-900 text-sm mt-2">{course.name}</h4>
                        </div>
                        <span className="text-xs font-black text-slate-700 shrink-0">
                          {course.duration} Years
                        </span>
                      </div>

                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between font-semibold">
                          <span className="text-slate-400 block text-[10px] uppercase">Eligibility:</span>
                          <span className="text-slate-800 font-bold max-w-[70%] text-right">{course.eligibility}</span>
                        </div>
                        <div className="flex justify-between font-semibold">
                          <span className="text-slate-400 block text-[10px] uppercase">Annual Fee:</span>
                          <span className="text-indigo-600 font-black">₹{course.fees.toLocaleString()}</span>
                        </div>

                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 mt-2">
                          <button
                            onClick={() => setEditingCourse(course)}
                            className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-[10px] font-bold text-slate-700 transition-colors cursor-pointer"
                          >
                            Edit Details
                          </button>
                          <button
                            onClick={() => handleDeleteCourse(course.id)}
                            className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-[10px] font-bold text-rose-700 transition-colors cursor-pointer border border-rose-150"
                          >
                            Delete Course
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ----------------------------------------------------
              VIEW 3: Application Management
          ---------------------------------------------------- */}
          {activeTab === 'applications' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto items-center">
                  <div className="relative w-full sm:max-w-xs">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search applicant or branch..."
                      value={appSearch}
                      onChange={(e) => setAppSearch(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2.5 pl-10 pr-4 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-indigo-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
                    {['All', 'Pending', 'Approved', 'Rejected'].map(status => (
                      <button
                        key={status}
                        onClick={() => setAppFilterStatus(status as any)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer shrink-0 ${
                          appFilterStatus === status
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                            : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                <span className="text-xs text-slate-500 font-bold">
                  {filteredApps.length} Round Choices Filed
                </span>
              </div>

              {/* Table */}
              <div className="glass-card rounded-2xl border border-slate-200/60 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                        <th className="py-3.5 px-6">Candidate</th>
                        <th className="py-3.5 px-4 text-center">Cutoff</th>
                        <th className="py-3.5 px-4">Counseling Choice (College)</th>
                        <th className="py-3.5 px-4">Stream Allocated</th>
                        <th className="py-3.5 px-4 text-center">Filing Date</th>
                        <th className="py-3.5 px-4 text-center">Allotment Status</th>
                        <th className="py-3.5 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredApps.map(app => (
                        <tr key={app.id} className="hover:bg-slate-50/40 transition-colors">
                          <td className="py-4 px-6 font-bold text-slate-900">{app.studentName}</td>
                          <td className="py-4 px-4 text-center font-black text-indigo-650">{app.studentCutoff.toFixed(2)}</td>
                          <td className="py-4 px-4 font-semibold text-slate-700">{app.collegeName}</td>
                          <td className="py-4 px-4 font-medium text-slate-600">{app.course}</td>
                          <td className="py-4 px-4 text-center font-semibold text-slate-400">{app.appliedDate}</td>
                          <td className="py-4 px-4 text-center">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                              app.status === 'Approved'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : app.status === 'Rejected'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                              {app.status === 'Approved' ? 'Seat Confirmed' : app.status === 'Rejected' ? 'Seat Released' : 'Pending Allotment'}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right space-x-1.5 shrink-0 whitespace-nowrap">
                            {app.status === 'Pending' ? (
                              <>
                                <button
                                  onClick={() => handleAppStatusChange(app.id, 'Approved')}
                                  className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[10px] font-bold text-emerald-700 transition-colors cursor-pointer border border-emerald-150"
                                >
                                  Approve Seat
                                </button>
                                <button
                                  onClick={() => handleAppStatusChange(app.id, 'Rejected')}
                                  className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-[10px] font-bold text-rose-700 transition-colors cursor-pointer border border-rose-150"
                                >
                                  Release Seat
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => handleAppStatusChange(app.id, 'Pending')}
                                className="px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-[10px] font-bold text-slate-500 transition-colors cursor-pointer"
                              >
                                Send to Review
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------
              VIEW 4: Seat Management
          ---------------------------------------------------- */}
          {activeTab === 'seats' && (
            <div id="seats" className="space-y-6 animate-fadeIn">
              
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60">
                <h3 className="text-sm font-bold text-slate-900">Seat Intake Matrices</h3>
                <p className="text-[10px] text-slate-500 font-medium">Verify department allocations, vacancies, and adjust annual counseling intakes limits</p>
              </div>

              {/* Seats Table */}
              <div className="glass-card rounded-2xl border border-slate-200/60 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                        <th className="py-3.5 px-6">College / Institution</th>
                        <th className="py-3.5 px-4">Course Branch</th>
                        <th className="py-3.5 px-4 text-center">Intake Capacity</th>
                        <th className="py-3.5 px-4 text-center">Seats Allocated</th>
                        <th className="py-3.5 px-4 text-center">Vacancies</th>
                        <th className="py-3.5 px-6 text-right">Adjust Intake Limit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {seatMatrix.map(s => (
                        <tr key={s.id} className="hover:bg-slate-50/40 transition-colors">
                          <td className="py-4 px-6 font-bold text-slate-900">{s.collegeName}</td>
                          <td className="py-4 px-4 font-semibold text-slate-600">{s.courseName}</td>
                          <td className="py-4 px-4 text-center font-bold text-slate-800 text-sm">{s.intake}</td>
                          <td className="py-4 px-4 text-center font-bold text-indigo-650">{s.filled}</td>
                          <td className="py-4 px-4 text-center font-bold text-emerald-600">
                            {s.vacant} Vacant
                          </td>
                          <td className="py-4 px-6 text-right max-w-xs">
                            <div className="flex items-center justify-end gap-3">
                              <input
                                type="range" min="60" max="180" step="10" value={s.intake}
                                onChange={(e) => handleIntakeSliderChange(s.id, Number(e.target.value))}
                                className="w-24 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                              />
                              <span className="text-[10px] text-slate-400 font-mono font-black shrink-0 w-8">{s.intake} seats</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------
              VIEW 5: Reports
          ---------------------------------------------------- */}
          {activeTab === 'reports' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div className="grid md:grid-cols-2 gap-6">
                
                {/* SVG Cutoff Odds breakdown */}
                <div className="glass-card rounded-2xl p-6 border border-slate-200/60 space-y-4">
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">TNEA Cutoff Odds Distribution</h4>
                    <p className="text-[10px] text-slate-405 font-medium">Overall active candidates distribution groups</p>
                  </div>
                  
                  <div className="relative h-44 w-full flex items-end justify-between px-6 pt-4 border-b border-slate-200">
                    <div className="flex flex-col items-center gap-1.5 w-16">
                      <div className="w-10 bg-emerald-500 rounded-t-lg transition-all duration-500" style={{ height: '110px' }} />
                      <span className="text-[9px] font-extrabold text-slate-450 uppercase">Safe (&gt;=190)</span>
                    </div>
                    <div className="flex flex-col items-center gap-1.5 w-16">
                      <div className="w-10 bg-indigo-500 rounded-t-lg transition-all duration-500" style={{ height: '140px' }} />
                      <span className="text-[9px] font-extrabold text-slate-450 uppercase">Target (175-190)</span>
                    </div>
                    <div className="flex flex-col items-center gap-1.5 w-16">
                      <div className="w-10 bg-amber-500 rounded-t-lg transition-all duration-500" style={{ height: '50px' }} />
                      <span className="text-[9px] font-extrabold text-slate-450 uppercase">Reach (&lt;175)</span>
                    </div>
                  </div>

                  <div className="text-[10px] font-semibold text-slate-500 leading-normal">
                    * Over 60% of verified applicants possess cutoff marks falling within premium government counselling options categories.
                  </div>
                </div>

                {/* Preferred courses */}
                <div className="glass-card rounded-2xl p-6 border border-slate-200/60 space-y-4">
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">Course Preferences Distribution</h4>
                    <p className="text-[10px] text-slate-400 font-medium">Candidate counseling selections count</p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div>
                      <div className="flex justify-between text-xs text-slate-500 font-bold mb-1">
                        <span>Computer Science (CSE)</span>
                        <span>54%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-650 rounded-full" style={{ width: '54%' }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-slate-500 font-bold mb-1">
                        <span>Information Technology (IT)</span>
                        <span>22%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: '22%' }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs text-slate-500 font-bold mb-1">
                        <span>Electronics & Communication (ECE)</span>
                        <span>16%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 rounded-full" style={{ width: '16%' }} />
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Relational database schema card */}
              <div id="database-design" className="glass-card rounded-2xl p-6 border border-slate-200/60 space-y-6 scroll-mt-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Database className="h-5 w-5 text-indigo-600" />
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">Relational Database PostgreSQL Schema Architecture</h4>
                    <p className="text-[10px] text-slate-500 font-medium font-sans">Entity relation schemas for storage nodes and counseling metrics databases</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
                  {/* Students Table */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <span className="font-black text-slate-900 block text-[10px] uppercase border-b pb-1 border-slate-200">Table: students</span>
                    <div className="flex justify-between text-slate-700">
                      <span>student_id (PK)</span>
                      <span className="text-slate-400">VARCHAR(64)</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>name</span>
                      <span className="text-slate-400">VARCHAR(128)</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>email</span>
                      <span className="text-slate-400">VARCHAR(128)</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>phone</span>
                      <span className="text-slate-400">VARCHAR(16)</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>marks_json</span>
                      <span className="text-slate-400">JSONB</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>exam_scores</span>
                      <span className="text-slate-400">JSONB</span>
                    </div>
                  </div>

                  {/* Colleges Table */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <span className="font-black text-slate-900 block text-[10px] uppercase border-b pb-1 border-slate-200">Table: colleges</span>
                    <div className="flex justify-between text-slate-700">
                      <span>college_name (PK)</span>
                      <span className="text-slate-400">VARCHAR(128)</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>location</span>
                      <span className="text-slate-400">VARCHAR(128)</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>fees</span>
                      <span className="text-slate-400">DECIMAL(10,2)</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>cutoff_json</span>
                      <span className="text-slate-400">JSONB</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>placement_pct</span>
                      <span className="text-slate-400">DECIMAL(5,2)</span>
                    </div>
                  </div>

                  {/* Courses Table */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <span className="font-black text-slate-900 block text-[10px] uppercase border-b pb-1 border-slate-200">Table: courses</span>
                    <div className="flex justify-between text-slate-700">
                      <span>course_name (PK)</span>
                      <span className="text-slate-400">VARCHAR(128)</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>eligibility</span>
                      <span className="text-slate-400">TEXT</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>fees</span>
                      <span className="text-slate-400">DECIMAL(10,2)</span>
                    </div>
                  </div>

                  {/* Predictions Table */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <span className="font-black text-slate-900 block text-[10px] uppercase border-b pb-1 border-slate-200">Table: predictions</span>
                    <div className="flex justify-between text-slate-700">
                      <span>student_id (FK)</span>
                      <span className="text-slate-400">VARCHAR(64)</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>prediction_score</span>
                      <span className="text-slate-400">DECIMAL(5,2)</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span>admission_prob</span>
                      <span className="text-slate-400">DECIMAL(5,2)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Machine Learning Module Architecture Card */}
              <div className="glass-card rounded-2xl p-6 border border-slate-200/60 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Sparkles className="h-5 w-5 text-indigo-600" />
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">AI & Machine Learning Engine Architecture</h4>
                    <p className="text-[10px] text-slate-500 font-medium font-sans">Data pipelines, recommendation algorithms, and prediction classifiers</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-3 gap-6 text-xs">
                  {/* Pipeline & Libraries */}
                  <div className="space-y-3">
                    <h5 className="font-extrabold text-slate-800 text-[11px] uppercase tracking-wider">Data Pipeline & Preprocessing</h5>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                      <div>
                        <strong className="text-slate-900 block text-[10px]">Data Sources:</strong>
                        <span className="text-slate-500 text-[10px] block mt-0.5">Government Counseling Portals, Public Educational Datasets, College Websites</span>
                      </div>
                      <div>
                        <strong className="text-slate-900 block text-[10px]">Model Fields:</strong>
                        <span className="text-slate-500 text-[10px] block mt-0.5">Student Marks, Entrance Exam Score, College Cutoff, Course, Category, Location</span>
                      </div>
                      <div>
                        <strong className="text-slate-900 block text-[10px]">Preprocessing Tasks:</strong>
                        <span className="text-slate-500 text-[10px] block mt-0.5">Duplicates Removal, Missing Value Imputation, One-Hot Category Encoding, MinMaxScaler Scaling</span>
                      </div>
                      <div>
                        <strong className="text-slate-900 block text-[10px]">Engineering Stack:</strong>
                        <span className="text-indigo-600 text-[10px] font-bold block mt-0.5">Pandas, NumPy, Scikit-Learn</span>
                      </div>
                    </div>
                  </div>

                  {/* ML Algorithms */}
                  <div className="space-y-3">
                    <h5 className="font-extrabold text-slate-800 text-[11px] uppercase tracking-wider">Admission Probability Prediction</h5>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                      <div>
                        <strong className="text-slate-900 block text-[10px]">Linear Regression & Random Forest:</strong>
                        <span className="text-slate-500 text-[10px] block mt-0.5">Predicts baseline and quota-specific counseling odds using historical cutoff marks.</span>
                      </div>
                      <div>
                        <strong className="text-slate-900 block text-[10px]">Gradient Boosting & XGBoost:</strong>
                        <span className="text-slate-500 text-[10px] block mt-0.5">Handles non-linear admission patterns and optimizes forecasting accuracy on seat matrices.</span>
                      </div>
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="space-y-3">
                    <h5 className="font-extrabold text-slate-800 text-[11px] uppercase tracking-wider">Recommendation Engines & Analytics</h5>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                      <div>
                        <strong className="text-indigo-600 block text-[10px]">College & Course Recommendations:</strong>
                        <span className="text-slate-500 text-[10px] block mt-0.5">KNN finds similar student profiles. Decision Trees/Random Forests recommend branches based on academic scores. Content-Based matching handles courses, locations, and fees.</span>
                      </div>
                      <div>
                        <strong className="text-indigo-600 block text-[10px]">System Analytics:</strong>
                        <span className="text-slate-500 text-[10px] block mt-0.5">Monitors admissions by course/state, demand trends, ML model accuracy (MAE/R2, feature importance), and prediction flows.</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ----------------------------------------------------
              VIEW 6: Notifications & Counselor Rules
          ---------------------------------------------------- */}
          {activeTab === 'notifications' && (
            <div className="grid lg:grid-cols-12 gap-6 animate-fadeIn">
              
              {/* Creator Rules (Left) */}
              <div className="lg:col-span-5 glass-card rounded-2xl p-6 border border-slate-200/60 h-fit space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Zap className="h-4.5 w-4.5 text-indigo-600" />
                    Create Counselor Guidance Rule
                  </h3>
                  <p className="text-[10px] text-slate-500 font-medium">Configure rules to pop notifications to students matching parameters</p>
                </div>

                <form onSubmit={handleCreateRecRule} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Rule Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Round 1 Merit Scholarship alert"
                      value={recTitle}
                      onChange={(e) => setRecTitle(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Min Cutoff Score</label>
                      <input
                        type="number" min="70" max="200" step="0.5" value={recCutoffMin}
                        onChange={(e) => setRecCutoffMin(Number(e.target.value))}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Quota Category</label>
                      <select
                        value={recCategory}
                        onChange={(e) => setRecCategory(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white cursor-pointer"
                      >
                        <option value="OC">OC (Open)</option>
                        <option value="BC">BC (Backward Class)</option>
                        <option value="BCM">BCM (Muslim)</option>
                        <option value="MBC">MBC (Most Backward)</option>
                        <option value="SC">SC (Scheduled Caste)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Recommendation Message Text</label>
                    <textarea
                      placeholder="Explain to matching candidates what counseling choices they should select..."
                      value={recDesc}
                      onChange={(e) => setRecDesc(e.target.value)}
                      rows={4}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white py-3 transition-colors cursor-pointer border-none shadow-sm"
                  >
                    <Zap size={13} />
                    Deploy Notification Rule
                  </button>
                </form>
              </div>

              {/* Active Rules List (Right) */}
              <div className="lg:col-span-7 space-y-4">
                <div className="glass-card rounded-2xl p-5 border border-slate-200/60 pb-3">
                  <h3 className="text-sm font-bold text-slate-900">Active Guidance Rule Sets</h3>
                  <p className="text-[10px] text-slate-500 font-medium mt-0.5">Deployed rules executing real-time alerts</p>
                </div>

                <div className="space-y-4">
                  {recommendationRules.map(rule => (
                    <div key={rule.id} className="glass-card rounded-2xl p-6 border border-slate-200/60 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-slate-900 text-sm">{rule.title}</h4>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-150 uppercase tracking-wider">
                          Active
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 font-medium leading-relaxed">{rule.desc}</p>

                      <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        <span>Filters: {rule.criteria}</span>
                        <span className="text-emerald-600 flex items-center gap-1">
                          <CheckCircle size={12} className="text-emerald-500" /> Deployed & Running
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </main>
      </div>

      {/* ----------------------------------------------------
          MODAL 1: Student Marksheet Verification Portal
      ---------------------------------------------------- */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="relative max-w-xl w-full rounded-3xl border border-slate-200 bg-white p-6 overflow-hidden shadow-2xl animate-scaleUp space-y-5">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-2">
              <div className="flex items-center gap-2">
                <Users className="h-5.5 w-5.5 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900">Marksheet OCR Verification</h2>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer border border-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
              
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 border border-slate-200 rounded-2xl text-xs">
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase font-bold">Candidate Name</span>
                  <span className="text-slate-800 font-black">{selectedStudent.name}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[9px] uppercase font-bold">Quota Quota Category</span>
                  <span className="text-slate-700 font-extrabold">{selectedStudent.community}</span>
                </div>
              </div>

              {/* Comparison table */}
              <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
                <div className="bg-slate-50 border-b border-slate-200 p-2 font-bold text-[10px] text-slate-500 uppercase tracking-wider text-center">
                  Subject Marks Verification Matrix
                </div>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                      <th className="p-2.5">Subject</th>
                      <th className="p-2.5 text-center">User Entered</th>
                      <th className="p-2.5 text-center">OCR Extracted</th>
                      <th className="p-2.5 text-right">Match Result</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="p-2.5 font-bold">Mathematics</td>
                      <td className="p-2.5 text-center font-bold">{selectedStudent.maths}</td>
                      <td className="p-2.5 text-center font-bold">92</td>
                      <td className="p-2.5 text-right font-black text-emerald-600">Match (100%)</td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="p-2.5 font-bold">Physics</td>
                      <td className="p-2.5 text-center font-bold">{selectedStudent.physics}</td>
                      <td className="p-2.5 text-center font-bold">88</td>
                      <td className="p-2.5 text-right font-black text-emerald-600">Match (100%)</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold">Chemistry</td>
                      <td className="p-2.5 text-center font-bold">{selectedStudent.chemistry}</td>
                      <td className="p-2.5 text-center font-bold">88</td>
                      <td className="p-2.5 text-right font-black text-emerald-600">Match (100%)</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="p-4 border border-indigo-200 bg-indigo-50/50 rounded-2xl flex items-center gap-2">
                <FileText size={16} className="text-indigo-600 shrink-0" />
                <span className="text-[10px] font-bold text-indigo-905 hover:underline cursor-pointer">
                  Click here to download and view uploaded marksheet_pdf (2.4 MB)
                </span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 flex justify-between gap-3">
              <button
                onClick={() => handleVerifyStudentStatus(selectedStudent.id, 'Flagged')}
                className="px-5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-xs font-bold text-rose-700 transition-colors border border-rose-150 cursor-pointer"
              >
                Flag Discrepancy
              </button>

              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleVerifyStudentStatus(selectedStudent.id, 'Verified')}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md cursor-pointer border-none"
                >
                  Approve Verification
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ----------------------------------------------------
          MODAL 2: Add College Registration Form
      ---------------------------------------------------- */}
      {showAddCollege && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <form onSubmit={handleAddCollegeSubmit} className="relative max-w-md w-full rounded-3xl border border-slate-200 bg-white p-6 overflow-hidden shadow-2xl animate-scaleUp space-y-4 text-slate-700">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-2">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-5.5 w-5.5 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900">Register Engineering College</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCollege(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer border border-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">College Name</label>
              <input
                type="text"
                placeholder="e.g. Coimbatore Institute of Tech"
                value={newCollegeName}
                onChange={(e) => setNewCollegeName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Location</label>
                <input
                  type="text"
                  placeholder="e.g. Coimbatore, TN"
                  value={newCollegeLoc}
                  onChange={(e) => setNewCollegeLoc(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Primary major</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science"
                  value={newCollegeMajor}
                  onChange={(e) => setNewCollegeMajor(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Quota Sliders */}
            <div className="space-y-2.5 border border-slate-100 p-3.5 rounded-2xl bg-slate-50/50">
              <span className="text-[10px] font-black text-slate-455 uppercase tracking-wider block">Set Default Quota Cutoffs</span>
              
              <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                <div>
                  <label className="block text-[9px] font-bold text-slate-450 uppercase mb-0.5">OC Cutoff: {newCutoffOC.toFixed(1)}</label>
                  <input
                    type="range" min="100" max="200" step="0.5" value={newCutoffOC}
                    onChange={(e) => setNewCutoffOC(Number(e.target.value))}
                    className="w-full accent-indigo-650 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-450 uppercase mb-0.5">BC Cutoff: {newCutoffBC.toFixed(1)}</label>
                  <input
                    type="range" min="100" max="200" step="0.5" value={newCutoffBC}
                    onChange={(e) => setNewCutoffBC(Number(e.target.value))}
                    className="w-full accent-indigo-650 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-450 uppercase mb-0.5">MBC Cutoff: {newCutoffMBC.toFixed(1)}</label>
                  <input
                    type="range" min="100" max="200" step="0.5" value={newCutoffMBC}
                    onChange={(e) => setNewCutoffMBC(Number(e.target.value))}
                    className="w-full accent-indigo-650 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-455 uppercase mb-0.5">SC Cutoff: {newCutoffSC.toFixed(1)}</label>
                  <input
                    type="range" min="100" max="200" step="0.5" value={newCutoffSC}
                    onChange={(e) => setNewCutoffSC(Number(e.target.value))}
                    className="w-full accent-indigo-650 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Annual Fee (₹)</label>
              <input
                type="number"
                value={newCollegeTuition}
                onChange={(e) => setNewCollegeTuition(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div className="border-t border-slate-100 pt-4 mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddCollege(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md shadow-indigo-600/10 cursor-pointer border-none"
              >
                Register College
              </button>
            </div>

          </form>
        </div>
      )}

      {/* ----------------------------------------------------
          MODAL 3: Edit College Cutoffs Form
      ---------------------------------------------------- */}
      {editingCollege && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <form onSubmit={handleEditCollegeSubmit} className="relative max-w-md w-full rounded-3xl border border-slate-200 bg-white p-6 overflow-hidden shadow-2xl animate-scaleUp space-y-4 text-slate-700">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-2">
              <div className="flex items-center gap-2">
                <Sliders className="h-5.5 w-5.5 text-indigo-700" />
                <h2 className="text-base font-bold text-slate-900">Modify Cutoff Thresholds</h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingCollege(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer border border-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="bg-indigo-50/45 p-3 rounded-2xl border border-indigo-100/50 mb-1">
              <span className="text-slate-800 font-bold block text-xs font-sans">{editingCollege.name}</span>
              <span className="text-[10px] text-slate-500 font-medium font-sans">{editingCollege.location}, TN</span>
            </div>

            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1.5">
              
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>OC Cutoff</span>
                  <span className="text-indigo-600 font-black">{editingCollege.cutoffOC.toFixed(2)}</span>
                </div>
                <input
                  type="range" min="100" max="200" step="0.5" value={editingCollege.cutoffOC}
                  onChange={(e) => setEditingCollege({ ...editingCollege, cutoffOC: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>BC Cutoff</span>
                  <span className="text-indigo-600 font-black">{editingCollege.cutoffBC.toFixed(2)}</span>
                </div>
                <input
                  type="range" min="100" max="200" step="0.5" value={editingCollege.cutoffBC}
                  onChange={(e) => setEditingCollege({ ...editingCollege, cutoffBC: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>MBC Cutoff</span>
                  <span className="text-indigo-600 font-black">{editingCollege.cutoffMBC.toFixed(2)}</span>
                </div>
                <input
                  type="range" min="100" max="200" step="0.5" value={editingCollege.cutoffMBC}
                  onChange={(e) => setEditingCollege({ ...editingCollege, cutoffMBC: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span>SC Cutoff</span>
                  <span className="text-indigo-600 font-black">{editingCollege.cutoffSC.toFixed(2)}</span>
                </div>
                <input
                  type="range" min="100" max="200" step="0.5" value={editingCollege.cutoffSC}
                  onChange={(e) => setEditingCollege({ ...editingCollege, cutoffSC: Number(e.target.value) })}
                  className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

            </div>

            <div className="border-t border-slate-100 pt-4 mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingCollege(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md shadow-indigo-600/10 cursor-pointer border-none"
              >
                Save Cutoffs
              </button>
            </div>

          </form>
        </div>
      )}
      {/* ----------------------------------------------------
          MODAL 4: Add Course Catalog Form
      ---------------------------------------------------- */}
      {showAddCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <form onSubmit={handleAddCourseSubmit} className="relative max-w-md w-full rounded-3xl border border-slate-200 bg-white p-6 overflow-hidden shadow-2xl animate-scaleUp space-y-4 text-slate-700">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-2">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5.5 w-5.5 text-indigo-650" />
                <h2 className="text-base font-bold text-slate-900">Add Course to Catalog</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCourse(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer border border-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Course Name</label>
              <input
                type="text"
                placeholder="e.g. Computer Science & Engineering (CSE)"
                value={newCourseName}
                onChange={(e) => setNewCourseName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Department</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science"
                  value={newCourseDept}
                  onChange={(e) => setNewCourseDept(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Duration (Years)</label>
                <input
                  type="number"
                  min="1" max="5"
                  value={newCourseDuration}
                  onChange={(e) => setNewCourseDuration(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Eligibility</label>
              <input
                type="text"
                placeholder="e.g. HSC Pass with PCM >= 50%"
                value={newCourseEligibility}
                onChange={(e) => setNewCourseEligibility(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Annual Fee (₹)</label>
              <input
                type="number"
                value={newCourseFees}
                onChange={(e) => setNewCourseFees(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div className="border-t border-slate-100 pt-4 mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddCourse(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md shadow-indigo-600/10 cursor-pointer border-none"
              >
                Register Course
              </button>
            </div>

          </form>
        </div>
      )}

      {/* ----------------------------------------------------
          MODAL 5: Edit Course Catalog Form
      ---------------------------------------------------- */}
      {editingCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <form onSubmit={handleEditCourseSubmit} className="relative max-w-md w-full rounded-3xl border border-slate-200 bg-white p-6 overflow-hidden shadow-2xl animate-scaleUp space-y-4 text-slate-700">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-2">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5.5 w-5.5 text-indigo-650" />
                <h2 className="text-base font-bold text-slate-900">Modify Course Catalog Details</h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer border border-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Course Name</label>
              <input
                type="text"
                value={editingCourse.name}
                onChange={(e) => setEditingCourse({ ...editingCourse, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Department</label>
                <input
                  type="text"
                  value={editingCourse.department}
                  onChange={(e) => setEditingCourse({ ...editingCourse, department: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Duration (Years)</label>
                <input
                  type="number"
                  min="1" max="5"
                  value={editingCourse.duration}
                  onChange={(e) => setEditingCourse({ ...editingCourse, duration: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Eligibility</label>
              <input
                type="text"
                value={editingCourse.eligibility}
                onChange={(e) => setEditingCourse({ ...editingCourse, eligibility: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Annual Fee (₹)</label>
              <input
                type="number"
                value={editingCourse.fees}
                onChange={(e) => setEditingCourse({ ...editingCourse, fees: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div className="border-t border-slate-100 pt-4 mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md shadow-indigo-600/10 cursor-pointer border-none"
              >
                Save Course
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
}
