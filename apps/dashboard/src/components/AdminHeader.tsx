'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import { Bell, Search, Wifi, WifiOff, Menu } from 'lucide-react';

interface HeaderProps {
  wsConnected: boolean;
  onToggleSidebar?: () => void;
}

export default function AdminHeader({ wsConnected, onToggleSidebar }: HeaderProps) {
  const pathname = usePathname();
  const { user } = useAuth();

  if (!user) return null;

  // Derive page title from route
  const getPageTitle = () => {
    if (pathname === '/admin') return 'System Overview';
    if (pathname?.startsWith('/admin/lots')) {
      if (pathname.includes('/slots')) return 'Slot Polygon Editor';
      return 'Parking Lots';
    }
    if (pathname === '/admin/tenants') return 'Operator Tenants';
    if (pathname === '/admin/users') return 'User Directory';
    if (pathname === '/admin/payments') return 'Consolidated Ledger';
    if (pathname === '/admin/audit') return 'System Audit Trail';
    if (pathname === '/admin/settings') return 'Global Config';
    return 'Admin Console';
  };

  return (
    <header className="h-16 fixed top-4 right-4 left-4 md:left-[288px] z-10 bg-surface-800/80 backdrop-blur-md border border-surface-600 rounded-[8px] flex items-center justify-between px-4 md:px-6">
      {/* Mobile Hamburger & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="w-10 h-10 rounded-[4px] bg-surface-900/40 border border-surface-600 flex items-center justify-center hover:bg-surface-700 transition md:hidden flex-shrink-0"
        >
          <Menu className="w-6 h-6 text-slate-350" />
        </button>
        <h2 className="text-sm md:text-md font-bold text-slate-100 uppercase tracking-wide truncate max-w-[150px] sm:max-w-none font-headline">
          {getPageTitle()}
        </h2>
      </div>

      {/* Actions and Status */}
      <div className="flex items-center gap-3 md:gap-6">
        {/* WS Status */}
        <div className="flex items-center gap-2.5 bg-surface-850 border border-surface-600 px-3.5 py-2 rounded-[4px] text-xs font-semibold">
          {wsConnected ? (
            <>
              <span className="w-2 h-2 rounded-full bg-indigo-400" />
              <span className="text-indigo-500 font-mono">LIVE FEED SYNC</span>
              <Wifi className="w-5 h-5 text-indigo-500" />
            </>
          ) : (
            <>
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-amber-500 font-mono">MONITOR ACTIVE</span>
              <WifiOff className="w-5 h-5 text-amber-500" />
            </>
          )}
        </div>

        {/* Notifications */}
        <button className="relative w-10 h-10 rounded-[4px] bg-surface-800 border border-surface-600 flex items-center justify-center hover:bg-surface-700 transition">
          <Bell className="w-6 h-6 text-slate-400" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500" />
        </button>

        {/* Search */}
        <div className="relative w-64 max-md:hidden">
          <Search className="absolute left-3 top-2.5 w-5 h-5 text-slate-550" />
          <input
            type="text"
            placeholder="Search slots, reservation IDs..."
            className="w-full pl-10 pr-4 py-2 rounded-[4px] bg-surface-800 border border-surface-600 text-xs text-slate-200 placeholder-slate-550 focus:outline-none focus:ring-2 focus:ring-slate-100 focus:border-transparent transition-all duration-150"
          />
        </div>
      </div>
    </header>
  );
}
