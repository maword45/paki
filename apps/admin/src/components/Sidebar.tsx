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

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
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
        { name: 'System Overview', href: '/', icon: LayoutDashboard },
        { name: 'Operator Tenants', href: '/tenants', icon: Building2 },
        { name: 'Parking Lots', href: '/lots', icon: MapPin },
        { name: 'User Directory', href: '/users', icon: Users },
        { name: 'Consolidated Ledger', href: '/payments', icon: CreditCard },
      ]
    : [];

  const menuSystem = isSuperAdmin
    ? [
        { name: 'System Audit Trail', href: '/audit', icon: FileSpreadsheet },
        { name: 'Global Config', href: '/settings', icon: Settings },
      ]
    : [];

  const getIsActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    if (href === '/lots') {
      return (
        pathname === '/lots' || (pathname?.startsWith('/lots/') && !pathname?.includes('/slots'))
      );
    }
    if (href.includes('/slots')) {
      return pathname?.includes('/slots') ?? false;
    }
    return pathname === href || (pathname?.startsWith(href + '/') ?? false);
  };

  return (
    <aside
      className={`fixed top-4 bottom-4 left-4 z-50 w-64 bg-surface-800 border border-surface-600 rounded-2xl flex flex-col justify-between shadow-2xl shadow-black/50 overflow-visible transition-transform duration-300 ease-in-out md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-[110%]'}`}
    >
      {/* Header - Workspace Selector Style (sidebar-08) */}
      <div className="p-3 border-b border-surface-600 flex-shrink-0">
        <div className="flex items-center justify-between w-full p-2 rounded-xl bg-surface-900/40 border border-surface-600 hover:bg-surface-700/50 cursor-pointer transition duration-150">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center flex-shrink-0 text-white shadow-md shadow-brand-900/30">
              <Car className="w-6 h-6" />
            </div>
            <div className="text-left min-w-0">
              <p className="text-sm font-bold text-slate-100 truncate leading-tight">
                Paki System Admin
              </p>
              <p className="text-[11px] text-slate-500 truncate leading-none mt-1">
                Global Administration
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <ChevronsUpDown className="w-5 h-5 text-slate-500 flex-shrink-0" />
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="w-6 h-6 rounded flex items-center justify-center hover:bg-surface-600 md:hidden ml-1"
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
                        <div className={isActive ? 'nav-item-active' : 'nav-item'}>
                          <Icon
                            className={`w-6 h-6 ${isActive ? 'text-brand-500' : 'text-slate-400'}`}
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
                        <div className={isActive ? 'nav-item-active' : 'nav-item'}>
                          <Icon
                            className={`w-6 h-6 ${isActive ? 'text-brand-500' : 'text-slate-400'}`}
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
              <div className="bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl p-4 text-xs font-semibold leading-relaxed">
                Access Denied. This console is restricted to Super Administrators.
              </div>
            </div>
          )}

          {/* Operator Switcher Group */}
          <div>
            <p className="px-3 text-[10px] font-bold text-brand-500 uppercase tracking-widest mb-2 font-semibold">
              Operations
            </p>
            <nav className="space-y-1">
              <a href="http://localhost:4000" target="_blank" rel="noopener noreferrer">
                <div className="flex items-center gap-3 px-3 py-2 rounded-xl text-brand-500 hover:text-brand-650 hover:bg-brand-500/10 border border-transparent hover:border-brand-500/20 font-semibold text-sm transition-all duration-150 cursor-pointer">
                  <LayoutDashboard className="w-6 h-6 text-brand-500" />
                  <span>Go to Operator Console</span>
                </div>
              </a>
            </nav>
          </div>
        </div>
      </div>

      {/* Footer User Account Menu (sidebar-08) */}
      <div
        className="p-3 border-t border-surface-600 bg-surface-900/30 flex-shrink-0 relative"
        ref={dropdownRef}
      >
        {/* Dropdown Popover */}
        {showUserMenu && (
          <div className="absolute bottom-16 left-2 right-2 z-30 bg-surface-800 border border-surface-600 rounded-xl shadow-2xl p-1.5 animate-fade-in space-y-1">
            <div className="px-2.5 py-1.5 border-b border-surface-700">
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                Logged in as
              </p>
              <p className="text-xs font-semibold text-slate-200 mt-0.5">{user.email}</p>
            </div>
            <button
              onClick={() => {
                setShowUserMenu(false);
                logout();
              }}
              className="w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 text-xs font-medium transition duration-150 text-left"
            >
              <LogOut className="w-5 h-5" />
              <span>Log Out</span>
            </button>
          </div>
        )}

        {/* User Card Button */}
        <button
          onClick={() => setShowUserMenu(!showUserMenu)}
          className="flex items-center justify-between w-full p-2 rounded-xl bg-transparent hover:bg-surface-700/50 transition duration-150"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-brand-500/15 border border-brand-500/20 text-brand-500 font-bold flex items-center justify-center flex-shrink-0 text-md">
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
          <ChevronsUpDown className="w-5 h-5 text-slate-500 flex-shrink-0 ml-1" />
        </button>
      </div>
    </aside>
  );
}
