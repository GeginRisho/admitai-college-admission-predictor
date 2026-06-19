// components/Sidebar.tsx

'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useAuth, Role } from './AuthProvider';
import {
  LayoutDashboard,
  User,
  GraduationCap,
  Brain,
  FileText,
  LogOut,
  Menu,
  X,
  Sparkles,
  Sliders,
  Settings,
  ShieldAlert,
  Database,
  Building,
  Terminal
} from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const { role, setRole, logout, user } = useAuth();
  const [hash, setHash] = useState('');

  // Hydration-safe hash state syncing
  useEffect(() => {
    setHash(window.location.hash);
    const handleHashChange = () => {
      setHash(window.location.hash);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [pathname]);



  // Nav items based on current role
  const getNavItems = () => {
    switch (role) {
      case 'ADMIN':
        return [
          { name: 'Counselor Dashboard', href: '/admin', icon: LayoutDashboard },
          { name: 'Interactive Analytics', href: '/analytics', icon: Sliders },
          { name: 'Seat Intake Matrix', href: '/admin#seats', icon: Building },
          { name: 'Database Schema', href: '/admin#database-design', icon: Database },
        ];
      case 'SUPER_ADMIN':
        return [
          { name: 'Command Center', href: '/super-admin', icon: LayoutDashboard },
          { name: 'Platform Analytics', href: '/analytics', icon: Sliders },
          { name: 'User Accounts', href: '/super-admin#user-management', icon: User },
          { name: 'Security Audit Logs', href: '/super-admin#audit-logs', icon: Terminal },
        ];
      case 'STUDENT':
      default:
        return [
          { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
          { name: 'Profile', href: '/profile', icon: User },
          { name: 'AI Prediction', href: '/predictions', icon: Brain },
          { name: 'Colleges', href: '/colleges', icon: GraduationCap },
          { name: 'Interactive Analytics', href: '/analytics', icon: Sliders },
          { name: 'Reports', href: '/reports', icon: FileText },
        ];
    }
  };

  const navItems = getNavItems();
  const isActive = (href: string) => {
    if (href.includes('#')) {
      return pathname + hash === href;
    }
    return pathname === href;
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 p-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 lg:hidden shadow-sm hover:bg-slate-50 transition-colors"
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar Overlay for Mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 flex flex-col justify-between border-r border-slate-200 bg-white p-6 transition-all duration-300 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Section */}
        <div>
          {/* Logo */}
          <div className="flex items-center gap-2 px-2 mb-6 mt-2 lg:mt-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-md shadow-indigo-500/15">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-slate-900 block leading-none">
                Admit<span className="text-indigo-600">AI</span>
              </span>
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                Admission Portal
              </span>
            </div>
          </div>

          {/* AI Banner Badge */}
          <div className="flex items-center gap-2 rounded-xl bg-indigo-50 border border-indigo-100/50 px-3 py-2.5 mb-6">
            <Sparkles className="h-4 w-4 text-indigo-600 shrink-0" />
            <span className="text-[11px] font-medium text-indigo-700">
              AI Engine Status: Active
            </span>
          </div>



          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => {
                    setIsOpen(false);
                    const targetPath = item.href.split('#')[0];
                    if (targetPath === pathname) {
                      setTimeout(() => {
                        window.dispatchEvent(new HashChangeEvent('hashchange'));
                      }, 80);
                    }
                  }}
                  className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 group relative ${
                    active
                      ? 'bg-indigo-50/70 text-indigo-700 border border-indigo-100/60 shadow-[0_1px_2px_rgba(99,102,241,0.05)]'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <Icon
                    size={18}
                    className={`transition-colors duration-200 ${
                      active ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  />
                  {item.name}
                  
                  {active && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-600"></span>
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section: Profile Card */}
        <div className="border-t border-slate-200 pt-4 mt-6">
          <div className="flex items-center gap-3 px-2 py-3 rounded-2xl bg-slate-50 border border-slate-200/60">
            <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-indigo-100 bg-slate-200">
              <img
                src={
                  role === 'SUPER_ADMIN'
                    ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
                    : role === 'ADMIN'
                    ? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200'
                    : 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200'
                }
                alt="User Avatar"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-bold text-slate-800 truncate leading-tight">
                {user?.name || (role === 'SUPER_ADMIN' ? 'Sarah Jenkins' : role === 'ADMIN' ? 'Dr. Aris Kumar' : 'Alex Chen')}
              </h4>
              <p className="text-[10px] text-slate-500 font-semibold truncate mt-0.5">
                {user?.email || (role === 'SUPER_ADMIN' ? 'sarah.j@admitai.com' : role === 'ADMIN' ? 'aris.k@tce.edu' : 'alex.chen@example.com')}
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50/60 transition-colors mt-2 text-left cursor-pointer"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}