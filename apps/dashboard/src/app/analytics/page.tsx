'use client';

import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
} from 'recharts';
import { TrendingUp, Clock, Coins, MapPin, Calendar, Download } from 'lucide-react';
import { formatTZS } from '@paki/shared-utils';

export default function AnalyticsPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Mock revenue chart data (TZS in thousands)
  const revenueData = [
    { day: 'Mon', revenue: 320 },
    { day: 'Tue', revenue: 410 },
    { day: 'Wed', revenue: 380 },
    { day: 'Thu', revenue: 480 },
    { day: 'Fri', revenue: 610 },
    { day: 'Sat', revenue: 520 },
    { day: 'Sun', revenue: 340 },
  ];

  // Mock peak occupancy data (% capacity)
  const occupancyData = [
    { hour: '07:00', rate: 25 },
    { hour: '09:00', rate: 60 },
    { hour: '11:00', rate: 85 },
    { hour: '13:00', rate: 70 },
    { hour: '15:00', rate: 90 },
    { hour: '17:00', rate: 80 },
    { hour: '19:00', rate: 45 },
    { hour: '21:00', rate: 20 },
  ];

  return (
    <div className="space-y-8 animate-fade-in relative">
      {/* Background ambient glows */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-brand-500/5 rounded-full blur-[80px] pointer-events-none animate-pulse-slow" />
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Performance Analytics</h1>
          <p className="text-xs text-slate-500 mt-1">
            Historical reporting, pricing optimization models, and occupancy analytics.
          </p>
        </div>

        <button className="btn-primary">
          <Download className="w-6 h-6" />
          <span>Export Analytics PDF</span>
        </button>
      </div>

      {/* Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="stat-card">
          <span className="stat-label">Average Booking duration</span>
          <div className="flex items-baseline gap-2">
            <span className="stat-value">2.4 hrs</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono flex items-center gap-1.5">
            <Clock className="w-5.5 h-5.5 text-slate-500" />
            <span>Mostly business parking</span>
          </p>
        </div>

        <div className="stat-card">
          <span className="stat-label">Peak Occupancy Slot</span>
          <div className="flex items-baseline gap-2">
            <span className="stat-value text-brand-500">15:00</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono flex items-center gap-1.5">
            <TrendingUp className="w-5.5 h-5.5 text-brand-500" />
            <span>Avg 92% occupancy peak</span>
          </p>
        </div>

        <div className="stat-card">
          <span className="stat-label">Highest Revenue Lot</span>
          <div className="flex items-baseline gap-2 text-slate-100 font-bold">
            <span className="text-lg">Kariakoo Market</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono flex items-center gap-1.5">
            <Coins className="w-5.5 h-5.5 text-brand-500" />
            <span>Avg TZS 3,000 / hr rate</span>
          </p>
        </div>

        <div className="stat-card">
          <span className="stat-label">Active Users</span>
          <span className="stat-value text-amber-500">842</span>
          <p className="text-xs text-slate-500 mt-2 font-mono flex items-center gap-1.5">
            <Calendar className="w-5.5 h-5.5 text-amber-500" />
            <span>Daily active drivers app</span>
          </p>
        </div>
      </div>

      {/* Chart Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Weekly Revenue Line Chart */}
        <div className="card space-y-6">
          <div>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">
              Weekly Revenue Trend (TZS × 1,000)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Total consolidated revenue streams per day.
            </p>
          </div>

          <div className="h-64">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e6e8ea" vertical={false} />
                  <XAxis dataKey="day" stroke="#76777d" fontSize={11} tickLine={false} />
                  <YAxis stroke="#76777d" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: '#e6e8ea',
                      borderRadius: '4px',
                      color: '#191c1e',
                      fontSize: '11px',
                      boxShadow: 'none',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#10B981"
                    strokeWidth={2}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full bg-surface-700/20 rounded-[8px] animate-pulse" />
            )}
          </div>
        </div>

        {/* Peak Hours Occupancy Bar Chart */}
        <div className="card space-y-6">
          <div>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">
              Hourly Occupancy Peak Rate (%)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Average parking lot occupancy load by hours.
            </p>
          </div>

          <div className="h-64">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={occupancyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e6e8ea" vertical={false} />
                  <XAxis dataKey="hour" stroke="#76777d" fontSize={11} tickLine={false} />
                  <YAxis stroke="#76777d" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderColor: '#e6e8ea',
                      borderRadius: '4px',
                      color: '#191c1e',
                      fontSize: '11px',
                      boxShadow: 'none',
                    }}
                  />
                  <Bar dataKey="rate" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full bg-surface-700/20 rounded-[8px] animate-pulse" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
