'use client';

import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import AdminSidebar from '../components/AdminSidebar';
import AdminHeader from '../components/AdminHeader';
import LoginPage from './login/page';
import { useWebSocket } from '../hooks/useWebSocket';
import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import './globals.css';

function MainLayoutContent({ children }: { children: React.ReactNode }) {
  const { user, loading, portalPreference, switchPortal, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Auto-redirect hooks based on role & portal preference
  React.useEffect(() => {
    if (user) {
      if (user.role === 'SUPER_ADMIN') {
        if (portalPreference === 'admin') {
          if (!pathname?.startsWith('/admin')) {
            router.push('/admin');
          }
        } else if (portalPreference === 'operator') {
          if (pathname?.startsWith('/admin')) {
            router.push('/operator');
          }
        }
      } else {
        if (pathname === '/' || pathname === '/login') {
          router.push('/operator');
        }
      }
    }
  }, [user, portalPreference, pathname, router]);

  React.useEffect(() => {
    // Extra safety guard: redirect operators/attendants away from admin routes
    if (user && user.role !== 'SUPER_ADMIN' && pathname?.startsWith('/admin')) {
      router.push('/operator');
    }
  }, [user, pathname, router]);

  // Connect to global socket messages
  const { connected } = useWebSocket(undefined);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-900 text-slate-100 flex overflow-hidden">
        {/* Sidebar Skeleton */}
        <aside className="fixed top-4 bottom-4 left-4 z-50 w-64 bg-surface-800 border border-surface-600 rounded-[8px] flex flex-col p-4 space-y-6 max-md:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-[4px] skeleton shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-4 skeleton w-3/4" />
              <div className="h-3 skeleton w-1/2" />
            </div>
          </div>
          <div className="space-y-4 pt-4 border-t border-surface-600">
            <div className="h-3 skeleton w-1/4" />
            <div className="space-y-2">
              <div className="h-9 skeleton w-full" />
              <div className="h-9 skeleton w-full" />
              <div className="h-9 skeleton w-full" />
            </div>
          </div>
        </aside>

        {/* Main Panel Content Skeleton */}
        <div className="flex-1 pl-4 pr-4 md:pl-[288px] flex flex-col min-h-screen w-full min-w-0">
          {/* Header Skeleton */}
          <header className="h-16 fixed top-4 right-4 left-4 md:left-[288px] z-10 bg-surface-800/80 backdrop-blur-md border border-surface-600 rounded-[8px] flex items-center justify-between px-6">
            <div className="h-5 skeleton w-24" />
            <div className="flex items-center gap-4">
              <div className="w-24 h-8 skeleton rounded-[4px]" />
              <div className="w-8 h-8 skeleton rounded-[4px]" />
            </div>
          </header>

          <main className="flex-1 py-6 pt-24 overflow-y-auto w-full space-y-6">
            <div className="h-32 skeleton rounded-[8px]" />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="h-24 skeleton rounded-[8px]" />
              <div className="h-24 skeleton rounded-[8px]" />
              <div className="h-24 skeleton rounded-[8px]" />
              <div className="h-24 skeleton rounded-[8px]" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 h-64 skeleton rounded-[8px]" />
              <div className="md:col-span-1 h-64 skeleton rounded-[8px]" />
            </div>
          </main>
        </div>
      </div>
    );
  }

  const isPublicRoute = pathname === '/' || pathname === '/login';

  // Auth Guard for private pages
  if (!user && !isPublicRoute) {
    return <LoginPage />;
  }

  // Render Public pages cleanly without Sidebars and Headers
  if (isPublicRoute) {
    if (pathname === '/login' && !user) {
      return <LoginPage />;
    }
    return <main className="w-full min-h-screen bg-surface-900 text-slate-100">{children}</main>;
  }

  // Dual-portal chooser screen for SUPER_ADMIN with no preference selected yet
  if (user && user.role === 'SUPER_ADMIN' && portalPreference === null) {
    return (
      <div className="min-h-screen bg-[#0d111c] flex items-center justify-center p-6 relative overflow-hidden text-slate-100 font-sans">
        {/* Background Patterns */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#cbd5e1_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e1_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-[0.05] pointer-events-none" />
        <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-indigo-500/10 blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-emerald-500/10 blur-[100px] pointer-events-none" />

        <div className="w-full max-w-3xl space-y-8 relative z-10 text-center">
          <div className="space-y-3 animate-fade-in">
            {/* Logo lockup */}
            <div className="flex items-center gap-2.5 justify-center select-none">
              <svg
                className="w-8 h-8 shrink-0"
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M30 20 V80 M30 20 H55 C65 20 75 30 75 42.5 C75 55 65 65 55 65 H30"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect x="38" y="32" width="22" height="22" rx="2" fill="#10B981" />
                <path
                  d="M44 43 L48 47 L56 39"
                  fill="none"
                  stroke="white"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-headline font-bold text-2xl tracking-tight text-slate-100">
                PAKI
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-slate-105 tracking-tight font-headline">
              Select Console Portal
            </h1>
            <p className="text-slate-400 text-xs max-w-md mx-auto">
              You have Super Administrator privileges. Choose which environment you want to manage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto pt-4 animate-fade-in">
            {/* System Admin Card */}
            <button
              onClick={() => {
                switchPortal('admin');
                router.push('/admin');
              }}
              className="group text-left p-6 rounded-[8px] bg-surface-800 border border-surface-600 hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all duration-200 flex flex-col justify-between h-60 shadow-lg hover:shadow-indigo-500/5"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-[4px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center group-hover:bg-indigo-550/20 transition-all">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-200 group-hover:text-indigo-400 transition-colors">
                    System Administrator
                  </h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Manage global platform settings, onboard and configure operator tenants, view
                    consolidated ledgers, manage user directories, and monitor system audit trails.
                  </p>
                </div>
              </div>
              <div className="text-xs font-semibold text-indigo-400 flex items-center gap-1 group-hover:translate-x-1.5 transition-transform pt-4">
                Enter Admin Portal &rarr;
              </div>
            </button>

            {/* Operator Console Card */}
            <button
              onClick={() => {
                switchPortal('operator');
                router.push('/operator');
              }}
              className="group text-left p-6 rounded-[8px] bg-surface-800 border border-surface-600 hover:border-brand-500/50 hover:bg-brand-500/5 transition-all duration-200 flex flex-col justify-between h-60 shadow-lg hover:shadow-brand-500/5"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-[4px] bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center group-hover:bg-brand-550/20 transition-all">
                  <svg
                    className="w-6 h-6 text-brand-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-200 group-hover:text-brand-400 transition-colors">
                    Operator Console
                  </h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    Configure active parking properties, design and publish visual slot layouts,
                    manage live bookings, monitor transactions, and oversee attendant staff.
                  </p>
                </div>
              </div>
              <div className="text-xs font-semibold text-brand-400 flex items-center gap-1 group-hover:translate-x-1.5 transition-transform pt-4">
                Enter Operator Portal &rarr;
              </div>
            </button>
          </div>

          <div className="pt-8 animate-fade-in">
            <button
              onClick={() => logout()}
              className="text-xs font-semibold text-slate-500 hover:text-slate-350 transition-colors underline"
            >
              Sign out from this account
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isAdminRoute = pathname?.startsWith('/admin') ?? false;

  const SidebarComponent = isAdminRoute ? AdminSidebar : Sidebar;
  const HeaderComponent = isAdminRoute ? AdminHeader : Header;

  return (
    <div className="min-h-screen bg-surface-900 text-slate-100 flex overflow-x-hidden">
      {/* Mobile Sidebar Backdrop Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Nav (Admin vs Operator) */}
      <SidebarComponent isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Panel Content */}
      <div className="flex-1 pl-4 pr-4 md:pl-[288px] flex flex-col min-h-screen w-full min-w-0">
        {/* Header toolbar (Admin vs Operator) */}
        <HeaderComponent
          wsConnected={connected}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        />

        {/* Dynamic Route Pages */}
        <main className="flex-1 py-6 pt-24 overflow-y-auto w-full">{children}</main>
      </div>
    </div>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const getDynamicTitle = (path: string) => {
    if (path === '/') return 'Paki Smart Parking — Tanzanian Parking Solutions';
    if (path === '/login') return 'Sign in | Paki Smart Parking';
    if (path === '/operator') return 'Overview | Paki Operator';
    if (path === '/lots') return 'Parking Lots | Paki Operator';
    if (path?.startsWith('/lots/') && path?.includes('/slots')) {
      const parts = path.split('/');
      const lotId = parts[2];
      const displayName = lotId.replace('lot-', '').replace(/-/g, ' ').toUpperCase();
      return `Live Slots Map - ${displayName} | Paki`;
    }
    if (path === '/reservations') return 'Reservations | Paki Operator';
    if (path === '/payments') return 'Payments Ledger | Paki Operator';
    if (path === '/analytics') return 'Performance Analytics | Paki Operator';
    if (path === '/staff') return 'Staff Directory | Paki Operator';
    if (path === '/settings') return 'Platform Settings | Paki Operator';

    // Admin
    if (path === '/admin') return 'System Dashboard | Admin';
    if (path === '/admin/tenants') return 'Operator Tenants | Admin';
    if (path === '/admin/lots') return 'Manage Parking Lots | Admin';
    if (path?.startsWith('/admin/lots/') && path?.includes('/slots')) {
      return 'Coordinate Polygon Editor | Admin';
    }
    if (path === '/admin/users') return 'User Directory | Admin';
    if (path === '/admin/payments') return 'Consolidated Ledger | Admin';
    if (path === '/admin/audit') return 'System Audit Trail | Admin';
    if (path === '/admin/settings') return 'Global Settings | Admin';

    return 'Console | Paki Smart Parking';
  };

  const title = getDynamicTitle(pathname || '/');

  return (
    <html lang="en" className="light">
      <head>
        <title>{title}</title>
        <meta name="description" content="Tanzanian Smart Parking Platform Console" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@300;400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface-900 text-slate-100 font-sans antialiased">
        <AuthProvider>
          <MainLayoutContent>{children}</MainLayoutContent>
        </AuthProvider>
      </body>
    </html>
  );
}
