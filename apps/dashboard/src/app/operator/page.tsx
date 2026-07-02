'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { Lot } from '@paki/shared-types';
import { formatTZS } from '@paki/shared-utils';
import { TrendingUp, AlertOctagon, ArrowRight, MapPin, Clock } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

interface AlertItem {
  id: string;
  type: 'overstay' | 'camera_down' | 'payment_fail';
  message: string;
  timestamp: string;
  severity: 'high' | 'medium' | 'low';
}

export default function OverviewPage() {
  const [lots, setLots] = useState<Lot[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  const [occupancyData] = useState([
    { hour: '07:00', rate: 25 },
    { hour: '09:00', rate: 60 },
    { hour: '11:00', rate: 85 },
    { hour: '13:00', rate: 70 },
    { hour: '15:00', rate: 92 },
    { hour: '17:00', rate: 80 },
    { hour: '19:00', rate: 45 },
    { hour: '21:00', rate: 20 },
  ]);

  const [alerts] = useState<AlertItem[]>([
    {
      id: 'alt-1',
      type: 'overstay',
      message: 'Vehicle T 413 DFG overstayed in Kariakoo Slot A-03 (Max 2h)',
      timestamp: '5 mins ago',
      severity: 'high',
    },
    {
      id: 'alt-2',
      type: 'camera_down',
      message: 'Oysterbay Camera CAM_02 stream disconnected',
      timestamp: '12 mins ago',
      severity: 'high',
    },
    {
      id: 'alt-3',
      type: 'payment_fail',
      message: 'Mobile payment request failed for +255 712 *** 345 (Timeout)',
      timestamp: '25 mins ago',
      severity: 'medium',
    },
  ]);

  const { user } = useAuth();

  useEffect(() => {
    setMounted(true);
    api.lots.list().then((res) => {
      setLots(res);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="space-y-8 animate-fade-in font-sans relative">
        {/* Background ambient glows */}
        <div className="absolute top-0 left-0 w-80 h-80 bg-brand-500/5 rounded-full blur-[80px] pointer-events-none" />
        <div
          className="absolute bottom-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-[90px] pointer-events-none"
          style={{ animationDelay: '1.5s' }}
        />

        {/* Hero banner skeleton */}
        <div className="h-32 w-full skeleton" />

        {/* Stats Grid skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="card h-28 flex flex-col justify-between p-5 border border-surface-600 bg-surface-800"
            >
              <div className="h-3 skeleton w-1/2" />
              <div className="h-6 skeleton w-2/3" />
              <div className="h-3 skeleton w-1/3" />
            </div>
          ))}
        </div>

        {/* Details Grid skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-4 skeleton w-1/4" />
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="card h-20 flex items-center justify-between p-4 border border-surface-600 bg-surface-800"
                >
                  <div className="space-y-2 w-1/3">
                    <div className="h-4 skeleton w-full" />
                    <div className="h-3 skeleton w-2/3" />
                  </div>
                  <div className="w-1/4 h-8 skeleton" />
                </div>
              ))}
            </div>
          </div>
          <div className="col-span-1 space-y-4">
            <div className="h-4 skeleton w-1/4" />
            <div className="card h-[216px] p-5 space-y-4 border border-surface-600 bg-surface-800">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex gap-3 pb-3 border-b border-surface-600 last:border-0 last:pb-0"
                >
                  <div className="w-7 h-7 rounded-[4px] skeleton flex-shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3 skeleton w-full" />
                    <div className="h-2 skeleton w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const totalSlots = lots.reduce((sum, l) => sum + l.totalSlots, 0);
  const availableSlots = lots.reduce((sum, l) => sum + l.availableSlots, 0);
  const occupiedSlots = totalSlots - availableSlots;
  const occupancyPercentage = totalSlots > 0 ? Math.round((occupiedSlots / totalSlots) * 100) : 0;

  const getGreeting = () => {
    if (!user) return 'Operator';
    if (user.role === 'SUPER_ADMIN') return 'Admin';
    if (user.role === 'ATTENDANT') return 'Attendant';
    return 'Operator';
  };

  return (
    <div className="space-y-8 animate-fade-in font-sans relative">
      {/* Background ambient glows */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-brand-500/5 rounded-full blur-[80px] pointer-events-none animate-pulse-slow" />
      <div
        className="absolute bottom-0 right-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-[90px] pointer-events-none animate-pulse-slow"
        style={{ animationDelay: '1.5s' }}
      />

      {/* Page Hero/Header */}
      <div className="flex justify-between items-center bg-surface-800 p-6 rounded-[8px] border border-surface-600 text-slate-100 relative overflow-hidden">
        <div className="space-y-1 relative z-10">
          <h1 className="text-2xl font-bold tracking-tight font-headline">
            Karibu Tena, {getGreeting()}
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            System operational. All parking cameras and payment systems are active.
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
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="stat-card">
          <span className="stat-label">Occupancy Rate</span>
          <div className="flex items-baseline gap-2">
            <span className="stat-value">{occupancyPercentage}%</span>
            <span className="stat-change-up flex items-center gap-1">
              <TrendingUp className="w-5 h-5 text-brand-500" /> +2.4%
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono">
            {occupiedSlots} / {totalSlots} occupied spaces
          </p>
        </div>

        <div className="stat-card">
          <span className="stat-label">Available Spaces</span>
          <span className="stat-value text-brand-500">{availableSlots}</span>
          <p className="text-xs text-slate-500 mt-2 font-mono">
            Across {lots.length} active parking lots
          </p>
        </div>

        <div className="stat-card">
          <span className="stat-label">Today's Revenue</span>
          <span className="stat-value">{formatTZS(485000)}</span>
          <p className="text-xs text-slate-500 mt-2 font-mono">TZS collections via mobile money</p>
        </div>

        <div className="stat-card">
          <span className="stat-label">Active Bookings</span>
          <span className="stat-value text-amber-500 font-bold">18</span>
          <p className="text-xs text-slate-500 mt-2 font-mono">8 arrivals pending in next 30m</p>
        </div>
      </div>

      {/* Global Occupancy Trend Chart */}
      <div className="card space-y-6 border border-surface-600 bg-surface-800">
        <div className="flex justify-between items-center border-b border-surface-600 pb-4">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
              Global Occupancy Load Trend (%)
            </h3>
            <p className="text-[10px] text-slate-500 mt-0.5">
              Live aggregated municipal slot utilization rates monitored by hour.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-brand-400/10 px-2.5 py-1 rounded-[4px] text-[10px] font-semibold text-brand-400 border border-brand-400/20 font-mono">
            LIVE MONITOR FEED
          </div>
        </div>

        <div className="h-64">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={occupancyData}>
                <defs>
                  <linearGradient id="colorOccupancy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e6e8ea" vertical={false} />
                <XAxis dataKey="hour" stroke="#76777d" fontSize={10} tickLine={false} />
                <YAxis
                  stroke="#76777d"
                  fontSize={10}
                  tickLine={false}
                  tickFormatter={(val) => `${val}%`}
                />
                <Tooltip
                  formatter={(value: any) => [`${value}%`, 'Occupancy Rate']}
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
                  dataKey="rate"
                  stroke="#10B981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorOccupancy)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full bg-surface-700/20 rounded-[8px] animate-pulse" />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Lot Summaries */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
            Parking Lot Availability
          </h2>

          <div className="grid grid-cols-1 gap-4">
            {lots.map((lot) => {
              const lotOccupied = lot.totalSlots - lot.availableSlots;
              const rate = Math.round((lotOccupied / lot.totalSlots) * 100);
              return (
                <div
                  key={lot.id}
                  className="card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-2 border border-surface-600"
                >
                  <div className="space-y-1">
                    <h3 className="font-bold text-slate-200 text-sm">{lot.name}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 font-sans">
                      <MapPin className="w-5.5 h-5.5 text-slate-400" /> {lot.address}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between sm:justify-end gap-6 sm:gap-8 w-full sm:w-auto border-t border-surface-600 sm:border-0 pt-3 sm:pt-0">
                    <div className="text-right">
                      <span className="text-lg font-bold font-mono text-slate-200">
                        {lot.availableSlots} / {lot.totalSlots}
                      </span>
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider">
                        Available Spaces
                      </p>
                    </div>

                    <div className="w-24">
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono mb-1">
                        <span>Rate</span>
                        <span>{rate}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-surface-600 rounded-[4px] overflow-hidden">
                        <div
                          className={`h-full rounded-[4px] ${rate > 85 ? 'bg-red-500' : rate > 60 ? 'bg-amber-500' : 'bg-brand-500'}`}
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                    </div>

                    <Link href={`/lots/${lot.id}/slots`}>
                      <button className="btn-ghost px-2.5 py-2">
                        <ArrowRight className="w-6 h-6 text-brand-500" />
                      </button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Real-time Alerts */}
        <div className="col-span-1 space-y-4">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
            Real-time System Alerts
          </h2>

          <div className="card space-y-4 border border-surface-600">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="flex gap-3 border-b border-surface-600 last:border-0 pb-3 last:pb-0"
              >
                <AlertOctagon
                  className={`w-7 h-7 shrink-0 ${alert.severity === 'high' ? 'text-red-500' : 'text-amber-500'}`}
                />
                <div className="space-y-1">
                  <p className="text-xs font-medium text-slate-200 leading-relaxed font-sans">
                    {alert.message}
                  </p>
                  <p className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5">
                    <Clock className="w-5 h-5 text-slate-400" /> {alert.timestamp}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
