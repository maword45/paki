'use client';

import React, { useState } from 'react';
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

interface AuditItem {
  id: string;
  user: string;
  action: string;
  details: string;
  timestamp: string;
  type: 'security' | 'tariff' | 'tenant';
}

export default function AdminOverviewPage() {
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
    <div className="space-y-8 animate-fade-in">
      {/* Admin Hero */}
      <div className="flex justify-between items-center bg-gradient-to-r from-brand-600 to-indigo-600 p-6 rounded-2xl shadow-xl border border-brand-400/20 text-white relative overflow-hidden">
        <div className="space-y-1 relative z-10">
          <h1 className="text-2xl font-bold tracking-tight">Paki System Administration</h1>
          <p className="text-xs text-brand-100 font-medium">
            Global network state: Operational. Monitoring 8 microservices across Hetzner Cloud
            clusters.
          </p>
        </div>
        <div className="absolute right-0 top-0 bottom-0 opacity-10 flex items-center justify-center pr-12 pointer-events-none">
          <Activity className="w-48 h-48" />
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
            <Building2 className="w-5.5 h-5.5 text-brand-500" />
            <span>Dar / Oysterbay / Kariakoo</span>
          </p>
        </div>

        <div className="stat-card">
          <span className="stat-label">Global Occupancy</span>
          <div className="flex items-baseline gap-2">
            <span className="stat-value text-brand-500">68%</span>
            <span className="stat-change-up flex items-center gap-1">
              <TrendingUp className="w-5 h-5 text-brand-500" /> +1.2%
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
            <Coins className="w-5.5 h-5.5 text-brand-500" />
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Microservices Cluster Health */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Server className="w-5.5 h-5.5 text-slate-400" />
            <span>Microservices Node Health</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {services.map((svc) => (
              <div key={svc.name} className="card flex items-center justify-between p-4">
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-200 text-sm">{svc.name}</h3>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Port {svc.port} · Hetzner Node
                  </p>
                </div>
                <div className="flex items-center gap-2 bg-brand-500/10 px-2.5 py-1 rounded-full text-[10px] font-semibold text-brand-500 border border-brand-500/20">
                  <span className="dot-green" />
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
                  <p className="text-[9px] text-brand-500 font-semibold uppercase tracking-wider mt-1">
                    By: {item.user}
                  </p>
                </div>
              </div>
            ))}
            <Link href="/audit">
              <button className="w-full btn-ghost border border-surface-600 hover:bg-surface-700 py-2.5 text-xs font-semibold mt-2 justify-center flex gap-1.5">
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
