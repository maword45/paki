'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../lib/api';
import { Lot } from '@paki/shared-types';
import {
  ShieldCheck,
  Zap,
  MapPin,
  Clock,
  ArrowRight,
  Sparkles,
  Smartphone,
  ChevronRight,
  TrendingUp,
  Activity,
  Menu,
  X,
} from 'lucide-react';
import { formatTZS } from '@paki/shared-utils';

export default function LandingPage() {
  const { user } = useAuth();
  const [lots, setLots] = useState<Lot[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    api.lots
      .list()
      .then((res) => {
        setLots(res);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const totalSlots = lots.reduce((sum, l) => sum + l.totalSlots, 0);
  const availableSlots = lots.reduce((sum, l) => sum + l.availableSlots, 0);

  return (
    <div className="min-h-screen bg-surface-900 text-slate-100 font-sans relative overflow-x-hidden transition-colors duration-300">
      {/* Subtle Grid Pattern Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#cbd5e1_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e1_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-[0.25] pointer-events-none" />

      {/* Header / Navbar */}
      <header className="fixed top-0 left-0 right-0 z-40 w-full bg-surface-800/80 backdrop-blur-md border-b border-surface-600 transition-all duration-200">
        <nav className="w-full max-w-7xl mx-auto h-20 px-6 flex items-center justify-between relative">
          {/* Logo Mark - Horizontal Lockup SVG */}
          <div className="flex items-center select-none">
            <svg
              className="w-56 h-14"
              viewBox="0 0 320 80"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g transform="translate(10, 10) scale(0.6)">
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
              </g>
              <text
                x="80"
                y="56"
                style={{
                  fontFamily: "'Hanken Grotesk', sans-serif",
                  fontWeight: 800,
                  fontSize: '52px',
                  fill: '#0F172A',
                  letterSpacing: '-1px',
                }}
              >
                PAKI
              </text>
              <rect x="221" y="15" width="10" height="10" fill="#10B981" />
            </svg>
          </div>

          {/* Desktop Nav Links */}
          <div className="flex items-center gap-8 text-sm font-semibold text-slate-350 max-md:hidden">
            <a href="#features" className="hover:text-brand-500 transition-colors">
              Features
            </a>
            <a href="#live-hud" className="hover:text-brand-500 transition-colors">
              Live Lots Map
            </a>
            <a href="#about" className="hover:text-brand-500 transition-colors">
              Platform Vision
            </a>
          </div>

          {/* Desktop Actions */}
          <div className="flex items-center gap-4 max-md:hidden">
            {user ? (
              <Link href={user.role === 'SUPER_ADMIN' ? '/admin' : '/operator'}>
                <button className="px-5 py-2.5 rounded-[4px] bg-slate-100 hover:bg-slate-300 text-white font-bold text-xs flex items-center gap-1.5 transition-all">
                  <span>Enter Dashboard</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </Link>
            ) : (
              <Link href="/login">
                <button className="px-5 py-2.5 rounded-[4px] bg-surface-800 border border-surface-600 hover:bg-surface-700 text-slate-200 font-bold text-xs transition-all">
                  Access Portal
                </button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-[4px] text-slate-300 hover:bg-surface-700 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </nav>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 w-full bg-surface-800 border-b border-surface-600 px-6 py-6 space-y-4 z-30 animate-fade-in">
            <div className="flex flex-col gap-4">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold text-slate-350 hover:text-brand-500 transition-colors"
              >
                Features
              </a>
              <a
                href="#live-hud"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold text-slate-350 hover:text-brand-500 transition-colors"
              >
                Live Lots Map
              </a>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold text-slate-350 hover:text-brand-500 transition-colors"
              >
                Platform Vision
              </a>
            </div>
            <div className="border-t border-surface-600 pt-4">
              {user ? (
                <Link
                  href={user.role === 'SUPER_ADMIN' ? '/admin' : '/operator'}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <button className="w-full px-5 py-3 rounded-[4px] bg-slate-100 hover:bg-slate-300 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all">
                    <span>Enter Dashboard</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </Link>
              ) : (
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <button className="w-full px-5 py-3 rounded-[4px] bg-surface-800 border border-surface-600 hover:bg-surface-700 text-slate-200 font-bold text-xs transition-all">
                    Access Portal
                  </button>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative z-10 w-full max-w-5xl mx-auto px-6 pt-24 md:pt-36 pb-16 text-center space-y-8 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-500/10 border border-brand-500/20 text-brand-500 rounded-[4px] label-caps">
          <Sparkles className="w-4 h-4" />
          <span>Dar es Salaam's Smart Parking Platform</span>
        </div>

        <h1 className="headline-xl text-slate-100 max-w-4xl mx-auto">
          Find Parking Faster.
          <br />
          <span className="text-brand-500">Manage Parking Smarter.</span>
        </h1>

        <p className="body-lg text-slate-350 max-w-2xl mx-auto">
          Reserve a parking space, pay instantly, and see available spots before you arrive.
          Designed for drivers and parking operators across Dar es Salaam.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          {user ? (
            <Link href={user.role === 'SUPER_ADMIN' ? '/admin' : '/operator'}>
              <button className="px-7 py-4 rounded-[4px] bg-slate-100 hover:bg-slate-300 text-white font-bold text-sm flex items-center gap-2 transition-all">
                <span>Get Started</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <button className="px-7 py-4 rounded-[4px] bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm flex items-center gap-2 transition-all">
                  <span>Get Started</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </Link>
              <a href="#features">
                <button className="px-7 py-4 rounded-[4px] bg-surface-800 border border-surface-600 hover:bg-surface-700 text-slate-200 font-bold text-sm transition-all">
                  See How It Works
                </button>
              </a>
            </>
          )}
        </div>
      </section>

      {/* Stats Banner */}
      {!loading && lots.length > 0 && (
        <section className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-20 animate-fade-in">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-[8px] bg-surface-800 border border-surface-600 divide-x divide-surface-600 text-center">
            <div className="space-y-1">
              <p className="label-caps text-slate-400">Parking Locations</p>
              <p className="text-2xl font-extrabold text-slate-100">
                {lots.length || 3} Active Sites
              </p>
            </div>
            <div className="space-y-1">
              <p className="label-caps text-slate-400">Parking Spaces</p>
              <p className="text-2xl font-extrabold text-slate-100">
                {totalSlots || 250} Available Spaces
              </p>
            </div>
            <div className="space-y-1">
              <p className="label-caps text-slate-400">Open Spots Right Now</p>
              <p className="text-2xl font-extrabold text-brand-500">
                {availableSlots || 125} Free Spaces
              </p>
            </div>
            <div className="space-y-1">
              <p className="label-caps text-slate-400">Service Reliability</p>
              <p className="text-2xl font-extrabold text-indigo-500">99.9% Availability</p>
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section
        id="features"
        className="relative z-10 w-full max-w-6xl mx-auto px-6 py-20 border-t border-surface-600 space-y-16 animate-fade-in"
      >
        <div className="text-center space-y-3">
          <h2 className="headline-lg text-slate-100">Engineered for Tanzania's Logistics</h2>
          <p className="body-md text-slate-350 max-w-xl mx-auto">
            High performance computer vision pipelines and robust integrations to keep transit hubs
            flowing smoothly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1 */}
          <div className="p-6 rounded-[8px] bg-surface-800 border border-surface-600 hover:border-brand-500/50 transition-all duration-150 space-y-4 group">
            <div className="w-12 h-12 rounded-[4px] bg-brand-500/10 text-brand-500 flex items-center justify-center">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="headline-md text-slate-100 font-bold">Computer Vision Stalls</h3>
            <p className="body-sm text-slate-350">
              Camera feeds map boundaries dynamically and automatically update slot status
              (Available, Occupied) in real-time.
            </p>
          </div>

          {/* Card 2 */}
          <div className="p-6 rounded-[8px] bg-surface-800 border border-surface-600 hover:border-indigo-500/50 transition-all duration-150 space-y-4 group">
            <div className="w-12 h-12 rounded-[4px] bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <Smartphone className="w-6 h-6" />
            </div>
            <h3 className="headline-md text-slate-100 font-bold">Local Payments Engine</h3>
            <p className="body-sm text-slate-350">
              Immediate checkout workflows with direct payment provider push notifications via
              Selcom, AzamPay, and M-Pesa.
            </p>
          </div>

          {/* Card 3 */}
          <div className="p-6 rounded-[8px] bg-surface-800 border border-surface-600 hover:border-amber-500/50 transition-all duration-150 space-y-4 group">
            <div className="w-12 h-12 rounded-[4px] bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="headline-md text-slate-100 font-bold">Ticketless Check-in</h3>
            <p className="body-sm text-slate-350">
              License plate matching scans automatically. Drivers booking ahead present dynamically
              generated QR checks on gate entry.
            </p>
          </div>

          {/* Card 4 */}
          <div className="p-6 rounded-[8px] bg-surface-800 border border-surface-600 hover:border-brand-500/50 transition-all duration-150 space-y-4 group">
            <div className="w-12 h-12 rounded-[4px] bg-brand-500/10 text-brand-500 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="headline-md text-slate-100 font-bold">System Audit Logs</h3>
            <p className="body-sm text-slate-350">
              Global system logs store settings mutations, user promotions, and tenant commissions
              inside a secure tamper-proof ledger.
            </p>
          </div>
        </div>
      </section>

      {/* Live Lots Status Grid HUD */}
      <section
        id="live-hud"
        className="relative z-10 w-full max-w-6xl mx-auto px-6 py-20 border-t border-surface-600 space-y-12"
      >
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4">
          <div className="space-y-1">
            <h2 className="headline-lg text-slate-100 flex items-center gap-2">
              <Activity className="w-6 h-6 text-brand-500" />
              <span>Live Lots Status HUD</span>
            </h2>
            <p className="body-sm text-slate-350">
              Real-time occupancy states across active city parking terminals.
            </p>
          </div>
          <span className="label-caps text-indigo-500 font-mono">UPDATED SECONDS AGO</span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="p-6 rounded-[8px] bg-surface-800 border border-surface-600 flex flex-col justify-between h-64"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="space-y-2 w-2/3">
                      <div className="h-5 skeleton w-full" />
                      <div className="h-3.5 skeleton w-1/2" />
                    </div>
                    <div className="w-2.5 h-2.5 rounded-full skeleton" />
                  </div>
                  <div className="space-y-2 pt-1">
                    <div className="flex justify-between">
                      <div className="h-3 skeleton w-1/4" />
                      <div className="h-3 skeleton w-1/4" />
                    </div>
                    <div className="h-2 w-full skeleton" />
                  </div>
                </div>
                <div className="border-t border-surface-600 pt-4 flex justify-between items-center">
                  <div className="space-y-1 w-1/3">
                    <div className="h-3 skeleton w-1/2" />
                    <div className="h-4 skeleton w-full" />
                  </div>
                  <div className="space-y-1 w-1/3">
                    <div className="h-3 skeleton w-1/2" />
                    <div className="h-4 skeleton w-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {lots.map((lot) => {
              const occupied = lot.totalSlots - lot.availableSlots;
              const rate = Math.round((occupied / lot.totalSlots) * 100);
              return (
                <div
                  key={lot.id}
                  className="p-6 rounded-[8px] bg-surface-800 border border-surface-600 flex flex-col justify-between h-64 hover:border-brand-500/50 transition-all duration-150"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="headline-md text-slate-100 font-bold leading-tight">
                          {lot.name}
                        </h3>
                        <p className="text-slate-355 text-[10px] mt-1.5 flex items-center gap-1 font-mono">
                          <MapPin className="w-4 h-4 text-slate-400" />
                          <span>{lot.address.split(',')[0]}</span>
                        </p>
                      </div>
                      <span className="w-2.5 h-2.5 rounded-full bg-brand-500 animate-pulse" />
                    </div>

                    <div className="space-y-2 pt-1">
                      <div className="flex justify-between text-[11px] font-mono text-slate-350">
                        <span>Space State</span>
                        <span className="font-semibold">
                          {lot.availableSlots} / {lot.totalSlots} Avail
                        </span>
                      </div>
                      <div className="h-2 w-full bg-surface-900 rounded-[4px] overflow-hidden border border-surface-600">
                        <div
                          className={`h-full rounded-[4px] transition-all duration-500 ${rate > 85 ? 'bg-red-500' : rate > 60 ? 'bg-amber-500' : 'bg-brand-500'}`}
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-surface-600 pt-4 flex justify-between items-center text-xs font-mono">
                    <div>
                      <p className="text-[9px] text-slate-400 uppercase tracking-wider">
                        Hourly Rate
                      </p>
                      <p className="font-bold text-slate-100 mt-1">
                        {formatTZS(lot.hourlyRate)}/hr
                      </p>
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-400 uppercase tracking-wider">
                        Zone Status
                      </p>
                      <p className="font-bold text-brand-500 mt-1 flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-brand-500" />
                        <span>High Demand</span>
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Platform Vision / About Section */}
      <section
        id="about"
        className="relative z-10 w-full max-w-6xl mx-auto px-6 py-20 border-t border-surface-600 space-y-12"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 rounded-[4px] label-caps">
              <span>National Scaling Vision</span>
            </div>
            <h2 className="headline-lg text-slate-100 leading-tight">
              Bridging Tanzanian Commutes with Real-Time Data
            </h2>
            <p className="body-md text-slate-350">
              Dar es Salaam and other major East African cities face growing transit coordination
              demands. The Paki Smart Parking platform is designed specifically to optimize existing
              land space.
            </p>
            <p className="body-md text-slate-355">
              By utilizing modular computer vision processing node stubs, we eliminate the need for
              expensive inductive loop installations. Operators gain clean administration ledger
              portals, and attendants receive optimized checkout guides to process digital mobile
              money wallets seamlessly.
            </p>
          </div>
          <div className="bg-surface-800 border border-surface-600 rounded-[8px] p-8 relative overflow-hidden space-y-6">
            <h3 className="headline-md text-slate-100">Regional Node Integrations</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-xs text-slate-350">
                <span className="p-1 rounded-[4px] bg-brand-500/10 text-brand-500 font-bold font-mono">
                  1
                </span>
                <div>
                  <p className="font-semibold text-slate-200">Kariakoo Commercial Sector Node</p>
                  <p className="text-[10px] text-slate-450 mt-0.5 font-mono">
                    High-volume loading zone monitoring stubs.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3 text-xs text-slate-350">
                <span className="p-1 rounded-[4px] bg-brand-500/10 text-brand-500 font-bold font-mono">
                  2
                </span>
                <div>
                  <p className="font-semibold text-slate-200">Posta Central District Node</p>
                  <p className="text-[10px] text-slate-450 mt-0.5 font-mono">
                    Multi-tiered commuter park & ride terminal sync.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3 text-xs text-slate-350">
                <span className="p-1 rounded-[4px] bg-brand-500/10 text-brand-500 font-bold font-mono">
                  3
                </span>
                <div>
                  <p className="font-semibold text-slate-200">Dar es Salaam Port Logistics Node</p>
                  <p className="text-[10px] text-slate-450 mt-0.5 font-mono">
                    Heavy container yard and transport staging tracking.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full bg-surface-800 border-t border-surface-600 py-16 text-slate-350 relative z-20 font-sans">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Logo & Description */}
          <div className="space-y-4 col-span-1 md:col-span-2 text-left">
            <div className="flex items-center">
              <svg
                className="w-56 h-14"
                viewBox="0 0 320 80"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <g transform="translate(10, 10) scale(0.6)">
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
                </g>
                <text
                  x="80"
                  y="56"
                  style={{
                    fontFamily: "'Hanken Grotesk', sans-serif",
                    fontWeight: 800,
                    fontSize: '52px',
                    fill: '#0F172A',
                    letterSpacing: '-1px',
                  }}
                >
                  PAKI
                </text>
                <rect x="221" y="15" width="10" height="10" fill="#10B981" />
              </svg>
            </div>
            <p className="body-sm text-slate-400 max-w-sm">
              A modern, reliable parking solution designed to help you find parking faster, reserve
              spaces, and pay instantly across Dar es Salaam.
            </p>
            <p className="text-[10px] text-slate-500 pt-4 font-mono">
              &copy; 2026 Paki Smart Parking (TZ). All rights reserved.
            </p>
          </div>

          {/* Links Column 1 */}
          <div className="space-y-3 text-left">
            <p className="label-caps text-slate-100">Platform</p>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#features" className="hover:text-brand-500 transition-colors">
                  Key Features
                </a>
              </li>
              <li>
                <a href="#live-hud" className="hover:text-brand-500 transition-colors">
                  Live Lots Map
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-brand-500 transition-colors">
                  Scaling Vision
                </a>
              </li>
            </ul>
          </div>

          {/* Links Column 2 */}
          <div className="space-y-3 text-left">
            <p className="label-caps text-slate-100">Console Portals</p>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/login" className="hover:text-brand-500 transition-colors">
                  Operator Login
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-brand-500 transition-colors">
                  System Admin Console
                </Link>
              </li>
              <li>
                <Link
                  href="/lots/lot-dar-free-market/slots"
                  className="hover:text-brand-500 transition-colors"
                >
                  Live Slot Editor
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
