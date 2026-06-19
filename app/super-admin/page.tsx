// app/super-admin/page.tsx

'use client';

import Sidebar from '@/components/Sidebar';
import { useState, useEffect } from 'react';
import { useAuth, extractErrorMessage } from '@/components/AuthProvider';
import { useRouter } from 'next/navigation';
import {
  ShieldAlert,
  Users,
  CheckCircle,
  AlertTriangle,
  Terminal,
  Settings,
  X,
  Plus,
  Key,
  TrendingUp,
  Award,
  Building,
  Mail,
  Zap,
  HelpCircle
} from 'lucide-react';

interface UserAccount {
  id: number;
  name: string;
  email: string;
  role: 'STUDENT' | 'ADMIN' | 'SUPER_ADMIN';
  status: string;
}

interface PendingCollege {
  id: number;
  name: string;
  location: string;
  proposedMajor: string;
  counselingFee: number;
  status: 'Pending' | 'Approved' | 'Rejected';
}

interface ComplaintTicket {
  id: number;
  creatorName: string;
  creatorRole: 'Student' | 'Admin';
  category: 'Counseling' | 'Marksheet' | 'Payment';
  message: string;
  status: 'Open' | 'Resolved';
  date: string;
}

interface Subscription {
  id: number;
  collegeName: string;
  plan: 'Premium Plan (₹25,000/yr)' | 'Standard Plan (Free)';
  expiryDate: string;
  status: 'Active' | 'Suspended';
}

export default function SuperAdminPage() {
  const { role, authenticatedFetch } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'approval' | 'audit' | 'analytics' | 'complaints' | 'subscriptions' | 'settings'>('users');
  const [successMsg, setSuccessMsg] = useState('');

  // Settings states
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [smtpServer, setSmtpServer] = useState('smtp.admitai.in');
  const [cacheExpiry, setCacheExpiry] = useState(3600);
  const [backupInterval, setBackupInterval] = useState('daily');

  // Accounts state
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [isUsersLoading, setIsUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState('');

  // Pending Colleges for Approval
  const [pendingColleges, setPendingColleges] = useState<PendingCollege[]>([
    { id: 1, name: 'Kumaraguru College of Technology', location: 'Coimbatore', proposedMajor: 'Computer Science & Engineering', counselingFee: 85000, status: 'Pending' },
    { id: 2, name: 'Loyola-ICAM College of Engineering', location: 'Chennai', proposedMajor: 'Information Technology', counselingFee: 95000, status: 'Pending' },
    { id: 3, name: 'Sona College of Technology', location: 'Salem', proposedMajor: 'Mechanical Engineering', counselingFee: 65000, status: 'Pending' },
  ]);

  // Complaint Tickets
  const [complaints, setComplaints] = useState<ComplaintTicket[]>([
    { id: 1, creatorName: 'Vikram Das', creatorRole: 'Student', category: 'Counseling', message: 'My cutoff shows BC quota threshold matches instead of my SC SC/ST quota group.', status: 'Open', date: 'Today' },
    { id: 2, creatorName: 'Dr. Aris Kumar', creatorRole: 'Admin', category: 'Marksheet', message: 'Discrepancy in Alex Chen chemistry OCR extraction verification marksheet.', status: 'Resolved', date: '1 day ago' },
    { id: 3, creatorName: 'Emily Watson', creatorRole: 'Student', category: 'Payment', message: 'Online payment of ₹5,000 for choice-filling failed but amount debited.', status: 'Open', date: '2 days ago' },
  ]);

  // Active college subscriptions list
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([
    { id: 1, collegeName: 'PSG College of Technology', plan: 'Premium Plan (₹25,000/yr)', expiryDate: '2027-06-15', status: 'Active' },
    { id: 2, collegeName: 'SSN College of Engineering', plan: 'Premium Plan (₹25,000/yr)', expiryDate: '2027-06-12', status: 'Active' },
    { id: 3, collegeName: 'Thiagarajar College of Engineering', plan: 'Standard Plan (Free)', expiryDate: '2027-06-14', status: 'Active' },
  ]);

  // Selected Ticket for resolution modal
  const [selectedTicket, setSelectedTicket] = useState<ComplaintTicket | null>(null);
  const [resolutionReply, setResolutionReply] = useState('');

  // New User Register State
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<'STUDENT' | 'ADMIN' | 'SUPER_ADMIN'>('STUDENT');

  // Audit Logs database
  const [auditLogs, setAuditLogs] = useState([
    { id: 1, type: 'COLLEGE_APPROVAL', actor: 'Sarah Jenkins', detail: 'Approved Kumaraguru College of Technology institution status.', time: 'Just now' },
    { id: 2, type: 'USER_ROLE_ELEVATION', actor: 'Sarah Jenkins', detail: 'User Dr. Aris Kumar elevated to ADMIN role.', time: '15 mins ago' },
    { id: 3, type: 'COMPLAINT_RESOLVED', actor: 'Sarah Jenkins', detail: 'Resolved ticket #2 mark discrepancy inquiry.', time: '2 hrs ago' },
    { id: 4, type: 'SECURITY_AUDIT', actor: 'SYSTEM', detail: 'Completed daily automated S3 backup snapshot log.', time: '1 day ago' },
    { id: 5, type: 'SUBSCRIPTION_RENEWAL', actor: 'SSN College', detail: 'Renewed Premium Institutional Account subscription.', time: '2 days ago' },
  ]);

  // Redirection Guards
  useEffect(() => {
    if (role === 'ADMIN') {
      router.push('/admin');
    } else if (role === 'STUDENT') {
      router.push('/dashboard');
    }
  }, [role, router]);

  // Hash selector
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const handleHashChange = () => {
        const hash = window.location.hash;
        if (hash === '#analytics') {
          setActiveTab('analytics');
          setTimeout(() => {
            const el = document.getElementById('analytics');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 200);
        } else if (hash === '#user-management' || hash === '#users' || !hash) {
          setActiveTab('users');
          setTimeout(() => {
            const el = document.getElementById('user-management');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 200);
        } else if (hash === '#audit-logs' || hash === '#audit') {
          setActiveTab('audit');
          setTimeout(() => {
            const el = document.getElementById('audit-logs');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 200);
        }
      };
      handleHashChange();
      window.addEventListener('hashchange', handleHashChange);
      return () => window.removeEventListener('hashchange', handleHashChange);
    }
  }, []);

  // Load users from backend
  useEffect(() => {
    if (role !== 'SUPER_ADMIN') return;

    const fetchUsers = async () => {
      setIsUsersLoading(true);
      setUsersError('');
      try {
        const response = await authenticatedFetch('http://localhost:8000/api/admin/users');
        if (!response.ok) {
          let errData;
          try {
            errData = await response.json();
          } catch {
            errData = { message: 'Failed to fetch users.' };
          }
          throw new Error(extractErrorMessage(errData));
        }
        const data = await response.json();
        setUsers(data);
      } catch (err: unknown) {
        setUsersError(extractErrorMessage(err));
      } finally {
        setIsUsersLoading(false);
      }
    };

    fetchUsers();
  }, [role, authenticatedFetch]);

  // ----------------------------------------------------
  // Action Handlers
  // ----------------------------------------------------
  const toggleUserStatus = (id: number) => {
    setUsers(users.map(u => {
      if (u.id === id) {
        const nextStatus = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
        setSuccessMsg(`Account for ${u.name} status set to ${nextStatus}.`);
        setTimeout(() => setSuccessMsg(''), 3500);
        return { ...u, status: nextStatus };
      }
      return u;
    }));

    const u = users.find(x => x.id === id);
    if (u) {
      const nextStatusStr = u.status === 'ACTIVE' ? 'Suspended' : 'Active';
      logAuditAction('USER_STATUS_CHANGE', 'Sarah Jenkins', `Account for ${u.name} status updated to ${nextStatusStr}`);
    }
  };

  const promoteUser = (id: number) => {
    setUsers(users.map(u => {
      if (u.id === id) {
        const nextRole = u.role === 'STUDENT' ? 'ADMIN' : u.role === 'ADMIN' ? 'SUPER_ADMIN' : 'STUDENT';
        setSuccessMsg(`Access role for ${u.name} updated to ${nextRole}.`);
        setTimeout(() => setSuccessMsg(''), 3500);
        return { ...u, role: nextRole };
      }
      return u;
    }));

    const u = users.find(x => x.id === id);
    if (u) {
      const nextRole = u.role === 'STUDENT' ? 'ADMIN' : u.role === 'ADMIN' ? 'SUPER_ADMIN' : 'STUDENT';
      logAuditAction('USER_ROLE_UPGRADE', 'Sarah Jenkins', `Modified role access of ${u.name} to ${nextRole}`);
    }
  };

  const handleCollegeApproval = (collegeId: number, status: 'Approved' | 'Rejected') => {
    setPendingColleges(pendingColleges.map(c => c.id === collegeId ? { ...c, status } : c));
    const name = pendingColleges.find(c => c.id === collegeId)?.name;
    setSuccessMsg(`College status: ${status} for ${name}`);
    setTimeout(() => setSuccessMsg(''), 3000);
    logAuditAction('COLLEGE_APPROVAL', 'Sarah Jenkins', `${status} institution profile registration for: ${name}`);
  };

  const handleResolveTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;
    setComplaints(complaints.map(t => t.id === selectedTicket.id ? { ...t, status: 'Resolved' } : t));
    logAuditAction('COMPLAINT_RESOLVED', 'Sarah Jenkins', `Resolved ticket #${selectedTicket.id} with reply: "${resolutionReply}"`);
    setSuccessMsg(`Ticket #${selectedTicket.id} resolved successfully!`);
    setTimeout(() => setSuccessMsg(''), 3000);
    setSelectedTicket(null);
    setResolutionReply('');
  };

  const handleRegisterUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail) {
      alert('Please fill in name and email.');
      return;
    }
    const newUser: UserAccount = {
      id: users.length + 1,
      name: newUserName,
      email: newUserEmail,
      role: newUserRole,
      status: 'ACTIVE',
    };
    setUsers([...users, newUser]);
    setShowAddUser(false);
    setSuccessMsg(`Registered new user account: ${newUserName}!`);
    setTimeout(() => setSuccessMsg(''), 3000);

    logAuditAction('USER_CREATION', 'Sarah Jenkins', `Registered new profile ${newUserName} with role ${newUserRole}`);

    setNewUserName('');
    setNewUserEmail('');
    setNewUserRole('STUDENT');
  };

  const logAuditAction = (type: string, actor: string, detail: string) => {
    const newLog = {
      id: auditLogs.length + 1,
      type,
      actor,
      detail,
      time: 'Just now'
    };
    setAuditLogs([newLog, ...auditLogs]);
  };

  const saveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('System configuration settings saved successfully!');
    setTimeout(() => setSuccessMsg(''), 3500);
    logAuditAction('SYSTEM_SETTINGS_UPDATE', 'Sarah Jenkins', `Updated settings. Maintenance mode set to ${maintenanceMode}`);
  };

  if (role !== 'SUPER_ADMIN') {
    return (
      <div className="flex bg-slate-50 min-h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="flex bg-slate-50 min-h-screen text-slate-800 font-sans">
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header */}
        <header className="sticky top-0 z-30 flex flex-col border-b border-slate-200/80 bg-white/70 p-6 backdrop-blur-md gap-4 w-full max-w-full min-w-0">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="h-6 w-6 text-indigo-600" />
                Platform Command Center (Super Admin)
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 font-sans">
                  Role: {role}
                </span>
              </h1>
              <p className="text-xs text-slate-500 font-medium mt-0.5">Approve incoming institutional accounts, manage user roles, audit platform activity logs, and resolve support grievances</p>
            </div>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex flex-wrap md:flex-nowrap gap-1.5 overflow-x-auto pb-2 border-t border-slate-100 pt-3 md:border-t-0 md:pt-0 w-full max-w-full">
            {[
              { id: 'users', label: 'User Management', icon: Users },
              { id: 'roles', label: 'Role Management', icon: Key },
              { id: 'approval', label: 'College Approval', icon: Building },
              { id: 'complaints', label: 'Complaints', icon: HelpCircle },
              { id: 'subscriptions', label: 'Subscriptions', icon: Award },
              { id: 'analytics', label: 'Platform Analytics', icon: TrendingUp },
              { id: 'audit', label: 'Audit Logs', icon: Terminal },
              { id: 'settings', label: 'System Settings', icon: Settings },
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

        {/* Scrollable Container */}
        <main className="flex-1 p-6 space-y-6 overflow-y-auto">

          {successMsg && (
            <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-800 flex items-center gap-2.5 animate-fadeIn">
              <CheckCircle size={16} className="text-emerald-650" />
              {successMsg}
            </div>
          )}

          {/* ----------------------------------------------------
              VIEW 1: User Management
          ---------------------------------------------------- */}
          {activeTab === 'users' && (
            <div id="user-management" className="space-y-6 animate-fadeIn">
              
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">User Account Operations</h3>
                  <p className="text-[10px] text-slate-500 font-medium">Activate or block user statuses on the active database node</p>
                </div>

                <button
                  onClick={() => setShowAddUser(true)}
                  className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition-colors px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-indigo-600/10 cursor-pointer"
                >
                  <Plus size={14} />
                  Register Account
                </button>
              </div>

              {isUsersLoading ? (
                <div className="flex items-center justify-center p-12 border border-slate-200 bg-white rounded-2xl">
                  <div className="flex flex-col items-center gap-3">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Retrieving Platform Users...
                    </p>
                  </div>
                </div>
              ) : usersError ? (
                <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-center text-xs font-bold text-rose-700 animate-fadeIn">
                  Failed to load users: {usersError}
                </div>
              ) : users.length === 0 ? (
                <div className="p-12 text-center text-xs text-slate-400 font-bold border border-slate-200 bg-white rounded-2xl">
                  No registered users found.
                </div>
              ) : (
                /* Accounts table */
                <div className="glass-card rounded-2xl border border-slate-200/60 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                          <th className="py-3.5 px-6">User Profile</th>
                          <th className="py-3.5 px-4">Current Active Role</th>
                          <th className="py-3.5 px-4 text-center">Status</th>
                          <th className="py-3.5 px-6 text-right font-bold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {users.map(u => (
                          <tr key={u.id} className="hover:bg-slate-50/40 transition-colors">
                            <td className="py-4 px-6">
                              <span className="font-bold text-slate-900 block">{u.name}</span>
                              <span className="text-[10px] text-slate-400 font-medium">{u.email}</span>
                            </td>
                            <td className="py-4 px-4 font-semibold">
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-slate-100 border border-slate-200 text-slate-700 font-sans">
                                {u.role}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-center">
                              <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${u.status === 'ACTIVE' ? 'text-emerald-700' : 'text-slate-400'}`}>
                                <span className={`h-2 w-2 rounded-full ${u.status === 'ACTIVE' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'} inline-block`} />
                                {u.status === 'ACTIVE' ? 'Active' : 'Blocked / Suspended'}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-right">
                              <button
                                onClick={() => toggleUserStatus(u.id)}
                                className={`px-3.5 py-1.5 rounded-xl font-bold text-[10px] transition-all cursor-pointer border ${
                                  u.status === 'ACTIVE'
                                    ? 'bg-rose-50 text-rose-700 border-rose-100 hover:bg-rose-100'
                                    : 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100'
                                }`}
                              >
                                {u.status === 'ACTIVE' ? 'Suspend Account' : 'Activate User'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ----------------------------------------------------
              VIEW 2: Role Management
          ---------------------------------------------------- */}
          {activeTab === 'roles' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60">
                <h3 className="text-sm font-bold text-slate-900">System Role Map Authority</h3>
                <p className="text-[10px] text-slate-500 font-medium">Re-route user access maps and elevate platform scopes (Student &gt; Admin &gt; Super Admin)</p>
              </div>

              {/* Roles list table */}
              <div className="glass-card rounded-2xl border border-slate-200/60 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                        <th className="py-3.5 px-6">System Account</th>
                        <th className="py-3.5 px-4">Email Address</th>
                        <th className="py-3.5 px-4">Authorized Access Scope</th>
                        <th className="py-3.5 px-6 text-right">Scope Shift</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map(u => (
                        <tr key={u.id} className="hover:bg-slate-50/40 transition-colors">
                          <td className="py-4 px-6 font-bold text-slate-900">{u.name}</td>
                          <td className="py-4 px-4 font-medium text-slate-500">{u.email}</td>
                          <td className="py-4 px-4">
                            <span className={`px-2.5 py-1 rounded text-[10px] font-extrabold border ${
                              u.role === 'SUPER_ADMIN'
                                ? 'bg-rose-50 text-rose-700 border-rose-150'
                                : u.role === 'ADMIN'
                                ? 'bg-indigo-50 text-indigo-700 border-indigo-150'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <button
                              onClick={() => promoteUser(u.id)}
                              className="px-3 py-1.5 rounded-xl border border-indigo-100 bg-indigo-50/40 hover:bg-indigo-50 text-[10px] font-bold text-indigo-700 transition-colors cursor-pointer"
                            >
                              Rotate Access Level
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
              VIEW 3: College Approval
          ---------------------------------------------------- */}
          {activeTab === 'approval' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60">
                <h3 className="text-sm font-bold text-slate-900">Institutional Registration Approvals</h3>
                <p className="text-[10px] text-slate-500 font-medium">Verify and approve new colleges requesting listings on the counseling portal</p>
              </div>

              <div className="glass-card rounded-2xl border border-slate-200/60 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                        <th className="py-3.5 px-6">Proposed College</th>
                        <th className="py-3.5 px-4">Location</th>
                        <th className="py-3.5 px-4">Top branch</th>
                        <th className="py-3.5 px-4 text-center">counseling Intake Fee</th>
                        <th className="py-3.5 px-4 text-center">Approval Status</th>
                        <th className="py-3.5 px-6 text-right">Verification Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pendingColleges.map(c => (
                        <tr key={c.id} className="hover:bg-slate-50/40 transition-colors">
                          <td className="py-4 px-6 font-bold text-slate-900">{c.name}</td>
                          <td className="py-4 px-4 font-semibold text-slate-600">{c.location}</td>
                          <td className="py-4 px-4 font-medium text-slate-505">{c.proposedMajor}</td>
                          <td className="py-4 px-4 text-center font-bold text-slate-700">₹{c.counselingFee.toLocaleString()}</td>
                          <td className="py-4 px-4 text-center">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                              c.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : c.status === 'Rejected' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-700'
                            }`}>
                              {c.status}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right space-x-2 whitespace-nowrap">
                            {c.status === 'Pending' ? (
                              <>
                                <button
                                  onClick={() => handleCollegeApproval(c.id, 'Approved')}
                                  className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[10px] font-bold text-emerald-700 border border-emerald-150 transition-colors cursor-pointer"
                                >
                                  Approve List
                                </button>
                                <button
                                  onClick={() => handleCollegeApproval(c.id, 'Rejected')}
                                  className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-[10px] font-bold text-rose-700 border border-rose-150 transition-colors cursor-pointer"
                                >
                                  Reject List
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => setPendingColleges(pendingColleges.map(x => x.id === c.id ? { ...x, status: 'Pending' } : x))}
                                className="px-2.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-[10px] font-bold text-slate-550 transition-colors cursor-pointer"
                              >
                                Re-evaluate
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
              VIEW 4: Complaint Management
          ---------------------------------------------------- */}
          {activeTab === 'complaints' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div className="glass-card rounded-2xl p-5 border border-slate-200/60">
                <h3 className="text-sm font-bold text-slate-900">Student Grievances Support Ticket Desk</h3>
                <p className="text-[10px] text-slate-505 font-medium font-sans">Track and resolve complaints registered by students or college admins</p>
              </div>

              {/* Tickets Table */}
              <div className="glass-card rounded-2xl border border-slate-200/60 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[9px]">
                        <th className="py-3.5 px-6">Creator Info</th>
                        <th className="py-3.5 px-4 text-center">Category</th>
                        <th className="py-3.5 px-4">Message Summary</th>
                        <th className="py-3.5 px-4 text-center">Filing Date</th>
                        <th className="py-3.5 px-4 text-center">Ticket Status</th>
                        <th className="py-3.5 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {complaints.map(t => (
                        <tr key={t.id} className="hover:bg-slate-50/40 transition-colors">
                          <td className="py-4 px-6">
                            <span className="font-bold text-slate-905 block">{t.creatorName}</span>
                            <span className="text-[10px] text-slate-400 font-semibold">{t.creatorRole} Account</span>
                          </td>
                          <td className="py-4 px-4 text-center">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                              t.category === 'Payment' ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                            }`}>
                              {t.category} Issue
                            </span>
                          </td>
                          <td className="py-4 px-4 text-slate-650 max-w-xs truncate font-medium">{t.message}</td>
                          <td className="py-4 px-4 text-center font-bold text-slate-400">{t.date}</td>
                          <td className="py-4 px-4 text-center">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                              t.status === 'Resolved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                            }`}>
                              {t.status}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <button
                              onClick={() => setSelectedTicket(t)}
                              className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-xs font-bold text-slate-700 transition-colors cursor-pointer"
                            >
                              {t.status === 'Resolved' ? 'View Details' : 'Resolve Grievance'}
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
              VIEW 5: Subscription Management
          ---------------------------------------------------- */}
          {activeTab === 'subscriptions' && (
            <div className="space-y-6 animate-fadeIn">
              
              <div className="grid md:grid-cols-2 gap-6">
                
                {/* Pricing Plans settings card */}
                <div className="glass-card rounded-2xl p-6 border border-slate-200/60 space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h4 className="font-extrabold text-slate-900 text-xs">Configure Institutional Pricing Plans</h4>
                    <p className="text-[10px] text-slate-400 font-medium">Update pricing config parameters for engineering colleges accounts</p>
                  </div>

                  <div className="space-y-3.5 text-xs">
                    <div className="p-4 rounded-xl border border-slate-200/60 bg-slate-50 flex justify-between items-center">
                      <div>
                        <span className="font-bold text-slate-800 block text-xs">Premium College Plan</span>
                        <span className="text-[10px] text-slate-500 font-medium">Unlocks detailed cutoff comparisons and analytics sliders for colleges</span>
                      </div>
                      <div className="text-right shrink-0 whitespace-nowrap pl-2">
                        <span className="text-lg font-black text-indigo-700">₹25,000</span>
                        <span className="text-[9px] text-slate-450 block font-bold">per year</span>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200/60 bg-slate-50 flex justify-between items-center">
                      <div>
                        <span className="font-bold text-slate-805 block text-xs">Standard College Plan</span>
                        <span className="text-[10px] text-slate-500 font-medium">Standard TNEA seat quota tracking logs</span>
                      </div>
                      <div className="text-right shrink-0 whitespace-nowrap pl-2">
                        <span className="text-lg font-black text-slate-800">Free</span>
                        <span className="text-[9px] text-slate-450 block font-bold">Standard account</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Subscriptions log list */}
                <div className="glass-card rounded-2xl p-6 border border-slate-200/60 space-y-4">
                  <div className="border-b border-slate-100 pb-3">
                    <h4 className="font-extrabold text-slate-900 text-xs">Active Institutional Subscribers</h4>
                    <p className="text-[10px] text-slate-400 font-medium">Subscriptions transactions timeline tracker</p>
                  </div>

                  <div className="space-y-3 max-h-[200px] overflow-y-auto pr-1">
                    {subscriptions.map(sub => (
                      <div key={sub.id} className="p-3 border border-slate-200 rounded-xl flex items-center justify-between text-xs font-semibold">
                        <div>
                          <span className="font-bold text-slate-800 block">{sub.collegeName}</span>
                          <span className="text-[9px] text-slate-400 font-bold block mt-0.5">{sub.plan}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-emerald-700 font-black block text-[10px] uppercase tracking-wider">{sub.status}</span>
                          <span className="text-[9px] text-slate-400 block mt-0.5">Expires: {sub.expiryDate}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ----------------------------------------------------
              VIEW 6: Platform Analytics
          ---------------------------------------------------- */}
          {activeTab === 'analytics' && (
            <div id="analytics" className="space-y-6 animate-fadeIn">
              
              <div className="grid md:grid-cols-4 gap-6">
                
                {/* Metric 1 */}
                <div className="glass-card rounded-2xl p-5 border border-slate-200/60 relative overflow-hidden">
                  <span className="text-xs font-semibold text-slate-500 block mb-1">Total Active Candidates</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-indigo-700 tracking-tight">24,500</span>
                    <span className="text-[10px] text-emerald-600 font-bold font-sans">+12%</span>
                  </div>
                  <span className="text-[9px] text-slate-400 block mt-2">Active registrations this round</span>
                </div>

                {/* Metric 2 */}
                <div className="glass-card rounded-2xl p-5 border border-slate-200/60 relative overflow-hidden">
                  <span className="text-xs font-semibold text-slate-500 block mb-1">Intake Fill Rate</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-indigo-700 tracking-tight">84.2%</span>
                    <span className="text-[10px] text-indigo-650 font-bold">Average</span>
                  </div>
                  <span className="text-[9px] text-slate-400 block mt-2">Counseling vacancy fill conversion</span>
                </div>

                {/* Metric 3 */}
                <div className="glass-card rounded-2xl p-5 border border-slate-200/60 relative overflow-hidden">
                  <span className="text-xs font-semibold text-slate-500 block mb-1">Institutional Revenue</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-extrabold text-indigo-700 tracking-tight">₹3,45,000</span>
                    <span className="text-[9px] text-emerald-600 font-extrabold">Active</span>
                  </div>
                  <span className="text-[9px] text-slate-400 block mt-2">Premium subscriptions collections</span>
                </div>

                {/* Metric 4 */}
                <div className="glass-card rounded-2xl p-5 border border-slate-200/60 relative overflow-hidden">
                  <span className="text-xs font-semibold text-slate-500 block mb-1">Active Complaints</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-rose-600 tracking-tight">2</span>
                    <span className="text-[9px] text-rose-605 font-bold">Open</span>
                  </div>
                  <span className="text-[9px] text-slate-400 block mt-2">Support tickets requiring review</span>
                </div>

              </div>

              {/* SVG counseling filling trends graph */}
              <div className="glass-card rounded-2xl p-6 border border-slate-200/60 space-y-4">
                <div>
                  <h4 className="font-extrabold text-slate-900 text-xs">Counselling Allocation Trends</h4>
                  <p className="text-[10px] text-slate-405 font-medium">Choice allocations round conversion filling timelines</p>
                </div>

                <div className="relative h-44 w-full pt-4">
                  <svg className="w-full h-full" viewBox="0 0 300 100" preserveAspectRatio="none">
                    <path d="M0 90 L 50 60 L 100 80 L 150 40 L 200 65 L 250 25 L 300 10 L 300 100 L 0 100 Z" fill="rgba(99,102,241,0.06)" />
                    <path d="M0 90 L 50 60 L 100 80 L 150 40 L 200 65 L 250 25 L 300 10" fill="none" stroke="#6366f1" strokeWidth="2.5" />
                  </svg>
                </div>
              </div>

            </div>
          )}

          {/* ----------------------------------------------------
              VIEW 7: Audit Logs
          ---------------------------------------------------- */}
          {activeTab === 'audit' && (
            <div id="audit-logs" className="max-w-2xl mx-auto space-y-4 animate-fadeIn">
              
              <div className="glass-card rounded-2xl p-6 border border-slate-200/60">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                  <Terminal className="h-5 w-5 text-indigo-600" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">Security Audit Log Timeline</h3>
                    <p className="text-[10px] text-slate-500 font-medium">Real-time administrator security transaction streams</p>
                  </div>
                </div>

                <div className="relative border-l border-slate-200 pl-4 ml-2 space-y-4 max-h-[400px] overflow-y-auto pr-1">
                  {auditLogs.map(log => (
                    <div key={log.id} className="relative animate-fadeIn">
                      <span className="absolute -left-6 top-1 h-3.5 w-3.5 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center shadow-sm" />
                      <div className="flex items-center justify-between text-[9px] font-bold text-slate-405 uppercase tracking-widest">
                        <span>{log.type}</span>
                        <span>{log.time}</span>
                      </div>
                      <p className="text-xs font-bold text-slate-700 mt-0.5">{log.actor}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5 font-medium leading-relaxed">{log.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ----------------------------------------------------
              VIEW 8: System Settings
          ---------------------------------------------------- */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl mx-auto animate-fadeIn">
              <form onSubmit={saveSettings} className="glass-card rounded-2xl p-6 border border-slate-200/60 space-y-6">
                
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <Settings className="h-5 w-5 text-indigo-600 animate-spin-slow" />
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">System Configurations</h3>
                    <p className="text-[10px] text-slate-500 font-medium font-sans">Modify caching intervals and maintenance redirect options</p>
                  </div>
                </div>

                <div className="space-y-4 pt-1">
                  
                  {/* Maintenance toggle */}
                  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/60">
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">System Maintenance Mode</span>
                      <p className="text-[10px] text-slate-505 leading-normal mt-0.5 font-sans">Locks choice-lock modifications databases during round allocations calculations.</p>
                    </div>

                    <input
                      type="checkbox"
                      checked={maintenanceMode}
                      onChange={(e) => setMaintenanceMode(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600 h-4.5 w-4.5 accent-indigo-600 cursor-pointer"
                    />
                  </div>

                  {/* Cache TTL */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Model Cache Expiry (TTL)</label>
                    <input
                      type="number"
                      value={cacheExpiry}
                      onChange={(e) => setCacheExpiry(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>

                </div>

                <div className="border-t border-slate-100 pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 transition-colors px-6 py-2.5 text-xs font-bold text-white shadow-sm shadow-indigo-600/10 cursor-pointer border-none"
                  >
                    Save Config Settings
                  </button>
                </div>

              </form>
            </div>
          )}

        </main>
      </div>

      {/* ----------------------------------------------------
          MODAL 1: Grievance Response Reply Modal
      ---------------------------------------------------- */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <form onSubmit={handleResolveTicket} className="relative max-w-md w-full rounded-3xl border border-slate-200 bg-white p-6 overflow-hidden shadow-2xl animate-scaleUp space-y-4 text-slate-700">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-2">
              <div className="flex items-center gap-2">
                <HelpCircle className="h-5.5 w-5.5 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900">Resolve Complaint Ticket</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer border border-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/50 text-xs font-semibold leading-relaxed">
              <span className="text-[10px] text-slate-400 block font-bold">TICKET COMPLAINT BY {selectedTicket.creatorName.toUpperCase()}</span>
              <p className="text-slate-800 font-black mt-1">"{selectedTicket.message}"</p>
            </div>

            {selectedTicket.status === 'Resolved' ? (
              <div className="p-4 border border-emerald-250 bg-emerald-50 text-xs font-bold text-emerald-805 rounded-xl">
                ✓ This ticket has been marked as Resolved. Response notification was pushed.
              </div>
            ) : (
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Resolution Reply Message</label>
                <textarea
                  required
                  placeholder="Explain resolution actions taken..."
                  value={resolutionReply}
                  onChange={(e) => setResolutionReply(e.target.value)}
                  rows={4}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white resize-none"
                />
              </div>
            )}

            <div className="border-t border-slate-100 pt-4 mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-600"
              >
                Close Panel
              </button>
              {selectedTicket.status !== 'Resolved' && (
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md shadow-indigo-600/10 cursor-pointer border-none"
                >
                  Resolve & Reply
                </button>
              )}
            </div>

          </form>
        </div>
      )}

      {/* ----------------------------------------------------
          MODAL 2: Register New Account Form
      ---------------------------------------------------- */}
      {showAddUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <form onSubmit={handleRegisterUser} className="relative max-w-md w-full rounded-3xl border border-slate-200 bg-white p-6 overflow-hidden shadow-2xl animate-scaleUp space-y-4 text-slate-700">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-2">
              <div className="flex items-center gap-2">
                <Users className="h-5.5 w-5.5 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900">Register System Account</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAddUser(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer border border-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">User Full Name</label>
              <input
                type="text"
                placeholder="e.g. Emily Watson"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs text-slate-800 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Email Address</label>
              <input
                type="email"
                placeholder="emily.w@example.com"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs text-slate-800 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Initial Account Role Access</label>
              <select
                value={newUserRole}
                onChange={(e) => setNewUserRole(e.target.value as any)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs text-slate-800 outline-none focus:border-indigo-500 cursor-pointer"
              >
                <option value="STUDENT">Student Candidate Portal Access</option>
                <option value="ADMIN">University Admin / Counselor Access</option>
                <option value="SUPER_ADMIN">System Developer / Super Administrator</option>
              </select>
            </div>

            <div className="border-t border-slate-100 pt-4 mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAddUser(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md shadow-indigo-600/10 cursor-pointer border-none"
              >
                Register Account
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
}
