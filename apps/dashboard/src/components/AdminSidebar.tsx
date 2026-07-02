'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard,
  Building2,
  MapPin,
  Users,
  CreditCard,
  FileSpreadsheet,
  Settings,
  LogOut,
  Car,
  ChevronsUpDown,
  X,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminSidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout, switchPortal } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  const isSuperAdmin = user.role === 'SUPER_ADMIN';

  const menuMain = isSuperAdmin
    ? [
        { name: 'System Overview', href: '/admin', icon: LayoutDashboard },
        { name: 'Operator Tenants', href: '/admin/tenants', icon: Building2 },
        { name: 'Parking Lots', href: '/admin/lots', icon: MapPin },
        { name: 'User Directory', href: '/admin/users', icon: Users },
        { name: 'Consolidated Ledger', href: '/admin/payments', icon: CreditCard },
      ]
    : [];

  const menuSystem = isSuperAdmin
    ? [
        { name: 'System Audit Trail', href: '/admin/audit', icon: FileSpreadsheet },
        { name: 'Global Config', href: '/admin/settings', icon: Settings },
      ]
    : [];

  const getIsActive = (href: string) => {
    if (href === '/admin') {
      return pathname === '/admin';
    }
    if (href === '/admin/lots') {
      return (
        pathname === '/admin/lots' ||
        (pathname?.startsWith('/admin/lots/') && !pathname?.includes('/slots'))
      );
    }
    if (href.includes('/slots')) {
      return pathname?.includes('/slots') ?? false;
    }
    return pathname === href || (pathname?.startsWith(href + '/') ?? false);
  };

  return (
    <aside
      className={`fixed top-4 bottom-4 left-4 z-50 w-64 bg-surface-800 border border-surface-600 rounded-[8px] flex flex-col justify-between overflow-visible transition-transform duration-300 ease-in-out md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-[110%]'}`}
    >
      {/* Header - Workspace Selector Style (sidebar-08) */}
      <div className="p-3 border-b border-surface-600 flex-shrink-0">
        <div className="flex items-center justify-between w-full p-2 rounded-[4px] bg-surface-900/40 border border-surface-600 hover:bg-surface-700/50 cursor-pointer transition duration-150">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-[4px] bg-surface-900 border border-surface-600 flex-shrink-0">
              <svg
                className="w-7 h-7"
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M30 20 V80 M30 20 H55 C65 20 75 30 75 42.5 C75 55 65 65 55 65 H30"
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect x="38" y="32" width="22" height="22" rx="2" fill="#6366F1" />
                <path
                  d="M44 43 L48 47 L56 39"
                  fill="none"
                  stroke="white"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="text-left min-w-0">
              <p className="text-sm font-bold text-slate-100 truncate leading-tight font-headline">
                Paki System Admin
              </p>
              <p className="text-[11px] text-slate-550 truncate leading-none mt-1 font-mono">
                Global Administration
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <ChevronsUpDown className="w-5 h-5 text-slate-550 flex-shrink-0" />
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="w-6 h-6 rounded-[4px] flex items-center justify-center hover:bg-surface-600 md:hidden ml-1"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Items (sidebar-08 groups) */}
      <div className="px-3 py-4 flex-1 flex flex-col justify-between overflow-y-auto">
        <div className="space-y-6">
          {isSuperAdmin ? (
            <>
              {/* Main Console Group */}
              <div>
                <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                  Platform
                </p>
                <nav className="space-y-1">
                  {menuMain.map((item) => {
                    const isActive = getIsActive(item.href);
                    const Icon = item.icon;

                    return (
                      <Link key={item.href} href={item.href}>
                        <div
                          className={
                            isActive
                              ? 'flex items-center gap-3 px-3 py-2 rounded-[4px] text-indigo-500 bg-indigo-500/10 border border-indigo-500/20 font-semibold text-sm cursor-pointer transition-all duration-150'
                              : 'nav-item'
                          }
                        >
                          <Icon
                            className={`w-6 h-6 ${isActive ? 'text-indigo-500' : 'text-slate-400'}`}
                          />
                          <span className="truncate">{item.name}</span>
                        </div>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* System Config Group */}
              <div>
                <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">
                  System
                </p>
                <nav className="space-y-1">
                  {menuSystem.map((item) => {
                    const isActive = getIsActive(item.href);
                    const Icon = item.icon;

                    return (
                      <Link key={item.href} href={item.href}>
                        <div
                          className={
                            isActive
                              ? 'flex items-center gap-3 px-3 py-2 rounded-[4px] text-indigo-500 bg-indigo-500/10 border border-indigo-500/20 font-semibold text-sm cursor-pointer transition-all duration-150'
                              : 'nav-item'
                          }
                        >
                          <Icon
                            className={`w-6 h-6 ${isActive ? 'text-indigo-500' : 'text-slate-400'}`}
                          />
                          <span className="truncate">{item.name}</span>
                        </div>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            </>
          ) : (
            <div className="p-3 text-center space-y-4">
              <div className="bg-red-500/10 border border-red-500/20 text-red-550 rounded-xl p-4 text-xs font-semibold leading-relaxed">
                Access Denied. This console is restricted to Super Administrators.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer User Account Menu (sidebar-08) */}
      <div
        className="p-3 border-t border-surface-600 bg-surface-900/30 flex-shrink-0 relative"
        ref={dropdownRef}
      >
        {/* Dropdown Popover */}
        {showUserMenu && (
          <div className="absolute bottom-16 left-2 right-2 z-30 bg-surface-800 border border-surface-600 rounded-[8px] p-1.5 animate-fade-in space-y-1">
            <div className="px-2.5 py-1.5 border-b border-surface-700">
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                Logged in as
              </p>
              <p className="text-xs font-semibold text-slate-200 mt-0.5">{user.email}</p>
            </div>
            {isSuperAdmin && (
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  switchPortal('operator');
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-[4px] text-brand-400 hover:text-brand-300 hover:bg-brand-500/10 text-xs font-medium transition duration-150 text-left border-b border-surface-700/50"
              >
                <Car className="w-5 h-5 text-brand-455" />
                <span>Switch to Operator Portal</span>
              </button>
            )}
            <button
              onClick={() => {
                setShowUserMenu(false);
                logout();
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-[4px] text-red-400 hover:text-red-300 hover:bg-red-500/10 text-xs font-medium transition duration-150 text-left"
            >
              <LogOut className="w-5 h-5" />
              <span>Log Out</span>
            </button>
          </div>
        )}

        {/* User Card Button */}
        <button
          onClick={() => setShowUserMenu(!showUserMenu)}
          className="flex items-center justify-between w-full p-2 rounded-[4px] bg-transparent hover:bg-surface-700/50 transition duration-150"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-[4px] bg-indigo-500/15 border border-indigo-500/20 text-indigo-500 font-bold flex items-center justify-center flex-shrink-0 text-md">
              {user.firstName[0]}
            </div>
            <div className="text-left min-w-0">
              <p className="text-xs font-semibold text-slate-200 truncate leading-tight">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-[10px] text-slate-500 truncate capitalize leading-none mt-0.5">
                {user.role.replace('_', ' ').toLowerCase()}
              </p>
            </div>
          </div>
          <ChevronsUpDown className="w-5 h-5 text-slate-550 flex-shrink-0 ml-1" />
        </button>
      </div>
    </aside>
  );
}
