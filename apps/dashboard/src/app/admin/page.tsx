'use client';

import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  Building2,
  Users,
  ShieldCheck,
  Activity,
  Server,
  ArrowRight,
  Clock,
  Coins,
  MapPin,
} from 'lucide-react';
import { formatTZS } from '@paki/shared-utils';
import Link from 'next/link';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

interface AuditItem {
  id: string;
  user: string;
  action: string;
  details: string;
  timestamp: string;
  type: 'security' | 'tariff' | 'tenant';
}

export default function AdminOverviewPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const [revenueData] = useState([
    { day: '07 Jun', amount: 1200000 },
    { day: '08 Jun', amount: 1450000 },
    { day: '09 Jun', amount: 1300000 },
    { day: '10 Jun', amount: 1680000 },
    { day: '11 Jun', amount: 1550000 },
    { day: '12 Jun', amount: 1900000 },
    { day: '13 Jun', amount: 1840000 },
  ]);

  const [services] = useState([
    { name: 'api-gateway', port: 3000, status: 'online' },
    { name: 'auth-service', port: 3001, status: 'online' },
    { name: 'tenant-service', port: 3002, status: 'online' },
    { name: 'parking-service', port: 3003, status: 'online' },
    { name: 'cv-service', port: 8000, status: 'online' },
    { name: 'payment-service', port: 3005, status: 'online' },
    { name: 'reservation-service', port: 3004, status: 'online' },
    { name: 'notification-service', port: 3006, status: 'online' },
  ]);

  const [audits] = useState<AuditItem[]>([
    {
      id: 'aud-1',
      user: 'admin@paki.co.tz',
      action: 'Tariff Update',
      details: 'Oysterbay Mall base hourly rate set to 2,500 TZS',
      timestamp: '15 mins ago',
      type: 'tariff',
    },
    {
      id: 'aud-2',
      user: 'admin@paki.co.tz',
      action: 'Tenant Onboarding',
      details: 'Onboarded Dar Free Market (dfm-tenant-id)',
      timestamp: '1 hour ago',
      type: 'tenant',
    },
    {
      id: 'aud-3',
      user: 'security-bot',
      action: 'API Key Rotate',
      details: 'Selcom push webhook payload signature key rotated',
      timestamp: '4 hours ago',
      type: 'security',
    },
  ]);

  return (
    <div className="space-y-8 animate-fade-in relative">
      {/* Background ambient glows */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none animate-pulse-slow" />
      <div
        className="absolute bottom-0 right-0 w-80 h-80 bg-brand-500/5 rounded-full blur-[90px] pointer-events-none animate-pulse-slow"
        style={{ animationDelay: '1.5s' }}
      />

      {/* Admin Hero */}
      <div className="flex justify-between items-center bg-surface-800 p-6 rounded-[8px] border border-surface-600 text-slate-100 relative overflow-hidden">
        <div className="space-y-1 relative z-10">
          <h1 className="text-2xl font-bold tracking-tight font-headline">
            Paki System Administration
          </h1>
          <p className="text-xs text-slate-500 font-medium font-sans">
            System Status: Fully Operational. All 8 background services running normally.
          </p>
        </div>
        <div className="absolute right-0 top-0 bottom-0 opacity-5 flex items-center justify-center pr-8 pointer-events-none z-0">
          <svg
            className="w-36 h-36"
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
      </div>

      {/* Global Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="stat-card">
          <span className="stat-label">Active Tenants</span>
          <div className="flex items-baseline gap-2">
            <span className="stat-value">4 Operators</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono flex items-center gap-1.5">
            <Building2 className="w-5.5 h-5.5 text-indigo-500" />
            <span>Dar / Oysterbay / Kariakoo</span>
          </p>
        </div>

        <div className="stat-card">
          <span className="stat-label">Global Occupancy</span>
          <div className="flex items-baseline gap-2">
            <span className="stat-value text-indigo-500">68%</span>
            <span className="stat-change-up flex items-center gap-1">
              <TrendingUp className="w-5 h-5 text-indigo-500" /> +1.2%
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono">326 / 480 slots occupied</p>
        </div>

        <div className="stat-card">
          <span className="stat-label">Combined Daily Revenue</span>
          <div className="flex items-baseline gap-2">
            <span className="stat-value">{formatTZS(1840000)}</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono flex items-center gap-1.5">
            <Coins className="w-5.5 h-5.5 text-indigo-500" />
            <span>Consolidated mobile money wallets</span>
          </p>
        </div>

        <div className="stat-card">
          <span className="stat-label">Total Users Managed</span>
          <span className="stat-value text-indigo-500">2,410</span>
          <p className="text-xs text-slate-500 mt-2 font-mono flex items-center gap-1.5">
            <Users className="w-5.5 h-5.5 text-indigo-500" />
            <span>Attendants, Drivers, Operators</span>
          </p>
        </div>
      </div>

      {/* Consolidated Revenue Chart */}
      <div className="card space-y-6 border border-surface-600 bg-surface-800">
        <div className="flex justify-between items-center border-b border-surface-600 pb-4">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
              Consolidated Revenue Trend (TZS)
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Consolidated daily revenue collections across all active municipal zones.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-indigo-500/10 px-2.5 py-1 rounded-[4px] text-[10px] font-semibold text-indigo-500 border border-indigo-500/20 font-mono">
            7-DAY AGGREGATION
          </div>
        </div>

        <div className="h-64">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6e8ea" vertical={false} />
                <XAxis dataKey="day" stroke="#76777d" fontSize={10} tickLine={false} />
                <YAxis
                  stroke="#76777d"
                  fontSize={10}
                  tickLine={false}
                  tickFormatter={(val) => `${val / 1000}k`}
                />
                <Tooltip
                  formatter={(value: any) => [formatTZS(value), 'Revenue']}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e6e8ea',
                    borderRadius: '4px',
                    color: '#191c1e',
                    fontSize: '11px',
                    boxShadow: 'none',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#6366F1"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorRevenue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full bg-surface-700/20 rounded-[8px] animate-pulse" />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Service Health Status */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Server className="w-5.5 h-5.5 text-slate-400" />
            <span>Service Health Status</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {services.map((svc) => (
              <div
                key={svc.name}
                className="card flex items-center justify-between p-4 border border-surface-600"
              >
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-200 text-sm">{svc.name}</h3>
                  <p className="text-[10px] text-slate-505 font-mono">System core service</p>
                </div>
                <div className="flex items-center gap-2 bg-indigo-500/10 px-2.5 py-1 rounded-[4px] text-[10px] font-semibold text-indigo-500 border border-indigo-500/20">
                  <span className="w-2 h-2 rounded-full bg-indigo-400" />
                  <span>ONLINE</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Global Security & Admin Audits */}
        <div className="col-span-1 space-y-4">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <ShieldCheck className="w-5.5 h-5.5 text-slate-400" />
            <span>Recent Admin Audits</span>
          </h2>

          <div className="card space-y-4">
            {audits.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 border-b border-surface-600 last:border-0 pb-3.5 last:pb-0"
              >
                <div className="space-y-1 w-full">
                  <div className="flex justify-between items-start">
                    <p className="text-xs font-bold text-slate-200">{item.action}</p>
                    <span className="text-[9px] font-mono text-slate-500 font-semibold">
                      {item.timestamp}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                    {item.details}
                  </p>
                  <p className="text-[9px] text-indigo-550 font-semibold uppercase tracking-wider mt-1">
                    By: {item.user}
                  </p>
                </div>
              </div>
            ))}
            <Link href="/admin/audit">
              <button className="w-full btn-ghost border border-surface-600 hover:bg-surface-700 py-2.5 text-xs font-semibold mt-2 justify-center flex gap-1.5 text-indigo-500 hover:text-indigo-400">
                <span>View Full Audit Trail</span>
                <ArrowRight className="w-5.5 h-5.5" />
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
