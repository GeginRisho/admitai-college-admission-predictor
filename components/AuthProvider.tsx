// components/AuthProvider.tsx
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';

export type Role = 'STUDENT' | 'ADMIN' | 'SUPER_ADMIN';

export function extractErrorMessage(err: unknown): string {
  if (!err) return 'An unknown error occurred.';
  if (typeof err === 'string') return err;
  
  if (err instanceof Error) {
    try {
      const parsed = JSON.parse(err.message);
      return extractErrorMessage(parsed);
    } catch {
      // Check if Error object has custom properties
      const obj = err as Record<string, any>;
      if (obj.detail && typeof obj.detail === 'string') {
        return obj.detail;
      }
      if (obj.response?.data?.detail && typeof obj.response.data.detail === 'string') {
        return obj.response.data.detail;
      }
      if (obj.response?.data?.message && typeof obj.response.data.message === 'string') {
        return obj.response.data.message;
      }
      if (obj.data?.detail && typeof obj.data.detail === 'string') {
        return obj.data.detail;
      }
      if (obj.data?.message && typeof obj.data.message === 'string') {
        return obj.data.message;
      }
      return err.message;
    }
  }

  if (typeof err === 'object') {
    const obj = err as Record<string, any>;

    // 1. Check response.data properties (Axios-like errors)
    if (obj.response && typeof obj.response === 'object') {
      const response = obj.response;
      if (response.data && typeof response.data === 'object') {
        const data = response.data;
        if (data.detail && typeof data.detail === 'string') {
          return data.detail;
        }
        if (data.message && typeof data.message === 'string') {
          return data.message;
        }
        if (Array.isArray(data.detail)) {
          return data.detail.map((d: any) => (d && typeof d === 'object' && 'msg' in d ? String(d.msg) : JSON.stringify(d))).join(', ');
        }
      }
      if (response.detail && typeof response.detail === 'string') {
        return response.detail;
      }
      if (response.message && typeof response.message === 'string') {
        return response.message;
      }
    }

    // 2. Check data properties directly (standard payload response errors)
    if (obj.data && typeof obj.data === 'object') {
      const data = obj.data;
      if (data.detail && typeof data.detail === 'string') {
        return data.detail;
      }
      if (data.message && typeof data.message === 'string') {
        return data.message;
      }
      if (Array.isArray(data.detail)) {
        return data.detail.map((d: any) => (d && typeof d === 'object' && 'msg' in d ? String(d.msg) : JSON.stringify(d))).join(', ');
      }
    }

    // 3. Check error.detail (obj.detail)
    if (obj.detail) {
      if (typeof obj.detail === 'string') {
        return obj.detail;
      }
      if (Array.isArray(obj.detail)) {
        return obj.detail.map((d: any) => (d && typeof d === 'object' && 'msg' in d ? String(d.msg) : JSON.stringify(d))).join(', ');
      }
      if (typeof obj.detail === 'object') {
        return extractErrorMessage(obj.detail);
      }
    }

    // 4. Check error.message (obj.message)
    if (obj.message && typeof obj.message === 'string') {
      return obj.message;
    }

    // 5. Check alias fields msg and error
    if (obj.msg && typeof obj.msg === 'string') {
      return obj.msg;
    }
    if (obj.error && typeof obj.error === 'string') {
      return obj.error;
    }

    try {
      const stringified = JSON.stringify(obj);
      return stringified === '{}' ? 'An error occurred.' : stringified;
    } catch {
      return 'An error occurred.';
    }
  }

  return String(err);
}

interface UserType {
  name: string;
  email: string;
}

interface AuthContextType {
  role: Role;
  setRole: (role: Role) => void;
  userEmail: string | null;
  user: UserType | null;
  isLoaded: boolean;
  login: (email: string, password: string) => Promise<Role>;
  logout: () => Promise<void>;
  registerUser: (name: string, email: string, password: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<string | undefined>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
  authenticatedFetch: (url: string, options?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<Role>('STUDENT');
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [user, setUser] = useState<UserType | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Helper to clear local storage and state
  const clearAuth = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUserEmail(null);
    setUser(null);
    setRoleState('STUDENT');
  };

  // Perform a silent token refresh
  const performRefresh = async (): Promise<string | null> => {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) return null;

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (response.ok) {
        const data = await response.json();
        localStorage.setItem('access_token', data.access_token);
        localStorage.setItem('refresh_token', data.refresh_token);
        return data.access_token;
      }
    } catch (error) {
      console.error('Silent token refresh failed:', error);
    }
    
    clearAuth();
    return null;
  };

  // Authenticated fetch wrapper that automatically appends access token and handles 401 refresh retries
  const authenticatedFetch = async (url: string, options: RequestInit = {}): Promise<Response> => {
    // Dynamically substitute localhost URL with production backend URL if configured
    let finalUrl = url;
    if (url.startsWith('http://localhost:8000')) {
      finalUrl = url.replace('http://localhost:8000', API_BASE_URL);
    }

    let token = localStorage.getItem('access_token');
    const headers = new Headers(options.headers || {});
    
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    
    const requestOptions = {
      ...options,
      headers,
    };

    let response = await fetch(finalUrl, requestOptions);

    if (response.status === 401) {
      // Access token expired, attempt silent refresh
      const newToken = await performRefresh();
      if (newToken) {
        // Retry request with new token
        const retryHeaders = new Headers(options.headers || {});
        retryHeaders.set('Authorization', `Bearer ${newToken}`);
        return fetch(url, { ...options, headers: retryHeaders });
      } else {
        // Refresh failed, redirect to login
        router.push('/login');
      }
    }

    return response;
  };

  // Fetch current user details (/me)
  const fetchCurrentUser = async (token: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUserEmail(data.email);
        setUser({ name: data.name, email: data.email });
        setRoleState(data.role as Role);
        return true;
      }
    } catch (error) {
      console.error('Fetching current user failed:', error);
    }
    return false;
  };

  // Initialize auth state on mount
  useEffect(() => {
    const initAuth = async () => {
      const accessToken = localStorage.getItem('access_token');
      const refreshToken = localStorage.getItem('refresh_token');

      if (accessToken) {
        const success = await fetchCurrentUser(accessToken);
        if (!success && refreshToken) {
          // Token expired or invalid, try to refresh
          const newAccessToken = await performRefresh();
          if (newAccessToken) {
            await fetchCurrentUser(newAccessToken);
          }
        }
      } else if (refreshToken) {
        // No access token but has refresh token
        const newAccessToken = await performRefresh();
        if (newAccessToken) {
          await fetchCurrentUser(newAccessToken);
        }
      }
      setIsLoaded(true);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string): Promise<Role> => {
    const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      let errData;
      try {
        errData = await response.json();
      } catch {
        errData = { message: 'Incorrect email or password.' };
      }
      throw new Error(extractErrorMessage(errData));
    }

    const data = await response.json();
    localStorage.setItem('access_token', data.access_token);
    localStorage.setItem('refresh_token', data.refresh_token);
    
    setUserEmail(data.user.email);
    setUser({ name: data.user.name, email: data.user.email });
    setRoleState(data.user.role as Role);
    
    return data.user.role as Role;
  };

  const registerUser = async (name: string, email: string, password: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, email, password }),
    });

    if (!response.ok) {
      let errData;
      try {
        errData = await response.json();
      } catch {
        errData = { message: 'Registration failed.' };
      }
      throw new Error(extractErrorMessage(errData));
    }
  };

  const forgotPassword = async (email: string): Promise<string | undefined> => {
    const response = await fetch(`${API_BASE_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      let errData;
      try {
        errData = await response.json();
      } catch {
        errData = { message: 'Failed to submit forgot password request.' };
      }
      throw new Error(extractErrorMessage(errData));
    }
    
    const data = await response.json();
    return data.detail; // Returns the token in dev mode
  };

  const resetPassword = async (token: string, newPassword: string): Promise<void> => {
    const response = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token, new_password: newPassword }),
    });

    if (!response.ok) {
      let errData;
      try {
        errData = await response.json();
      } catch {
        errData = { message: 'Failed to reset password.' };
      }
      throw new Error(extractErrorMessage(errData));
    }
  };

  const setRole = (newRole: Role) => {
    setRoleState(newRole);
  };

  const logout = async () => {
    try {
      const token = localStorage.getItem('access_token');
      if (token) {
        await fetch(`${API_BASE_URL}/api/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
      }
    } catch (e) {
      console.error('Logout request failed:', e);
    }
    clearAuth();
    router.push('/login');
  };

  // Route protection logic
  useEffect(() => {
    if (!isLoaded) return;

    const isPublic = pathname === '/' || pathname === '/login' || pathname === '/register' || pathname === '/forgot-password' || pathname === '/reset-password';

    if (!userEmail) {
      if (!isPublic) {
        router.push('/login');
      }
      return;
    }

    if (pathname === '/login' || pathname === '/register' || pathname === '/forgot-password' || pathname === '/reset-password') {
      if (role === 'SUPER_ADMIN') {
        router.push('/super-admin');
      } else if (role === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
      return;
    }

    if (role === 'STUDENT') {
      if (pathname.startsWith('/admin') || pathname.startsWith('/super-admin')) {
        router.push('/dashboard');
      }
    } else if (role === 'ADMIN') {
      if (pathname.startsWith('/super-admin')) {
        router.push('/admin');
      }
    }
  }, [role, pathname, isLoaded, userEmail, router]);

  // Check authorization during render to prevent rendering unauthorized children
  const isAuthorized = () => {
    if (!isLoaded) return true; // Show loading spinner during load

    const isPublic = pathname === '/' || pathname === '/login' || pathname === '/register' || pathname === '/forgot-password' || pathname === '/reset-password';

    if (!userEmail) {
      return isPublic;
    }

    if (pathname === '/login' || pathname === '/register' || pathname === '/forgot-password' || pathname === '/reset-password') {
      return false;
    }

    if (role === 'STUDENT') {
      if (pathname.startsWith('/admin') || pathname.startsWith('/super-admin')) {
        return false;
      }
    } else if (role === 'ADMIN') {
      if (pathname.startsWith('/super-admin')) {
        return false;
      }
    }
    return true;
  };

  const authorized = isAuthorized();

  return (
    <AuthContext.Provider value={{ 
      role, setRole, userEmail, user, isLoaded, login, logout, 
      registerUser, forgotPassword, resetPassword, authenticatedFetch 
    }}>
      {isLoaded && authorized ? children : !isLoaded ? (
        <div className="flex items-center justify-center min-h-screen bg-slate-50">
          <div className="flex flex-col items-center gap-3">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Loading AdmitAI...
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center min-h-screen bg-slate-50 p-6 grid-bg">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xl animate-scaleUp">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 border border-rose-100 shadow-sm">
              <ShieldAlert className="h-7 w-7" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Access Restricted</h2>
            <p className="mt-2 text-sm text-slate-500 font-medium leading-relaxed">
              Your account role <span className="font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-xs">{role}</span> does not have permission to view this section of the AdmitAI platform.
            </p>
            <div className="mt-6 flex flex-col items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600"></div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                Safely redirecting you to your homepage...
              </p>
            </div>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
