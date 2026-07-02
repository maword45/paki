'use client';

import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Lock, Mail, AlertCircle, Smartphone, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('operator@paki.co.tz');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const success = await login(email, password);
      if (!success) {
        setError('Invalid credentials. Password must be at least 6 characters.');
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4FF] flex items-center justify-center p-4 md:p-8 relative overflow-hidden text-slate-100 font-sans">
      {/* Grid Pattern Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#cbd5e1_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e1_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-[0.15] pointer-events-none" />

      {/* Card Wrapper Container */}
      <div className="w-full max-w-5xl bg-surface-800 border border-surface-600 rounded-[16px] flex flex-col md:flex-row p-3 relative z-10">
        {/* Left Column - Form (50% Width on desktop) */}
        <div className="w-full md:w-[50%] p-8 md:p-12 flex flex-col justify-between">
          {/* Header Branding */}
          <div className="flex items-center gap-2.5 select-none mb-8 md:mb-0">
            <svg
              className="w-7 h-7 shrink-0"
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
            <span className="font-headline font-bold text-2xl tracking-tight text-slate-100">
              PAKI
            </span>
          </div>

          {/* Form Content */}
          <div className="space-y-8 md:my-auto py-6">
            <div className="space-y-2.5">
              <h1 className="text-4xl font-bold font-headline tracking-tight text-slate-100">
                Sign in
              </h1>
              <p className="text-sm md:text-base text-slate-350">
                Welcome back! Please enter your details.
              </p>
            </div>

            {error && (
              <div className="flex items-center gap-2 bg-red-600/10 border border-red-650/20 text-red-500 p-3.5 rounded-[4px] text-xs font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-350 uppercase tracking-widest">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="input pl-12 py-3 text-base"
                    placeholder="operator@paki.co.tz"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-slate-350 uppercase tracking-widest">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="input pl-12 pr-12 py-3 text-base"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-3.5 text-slate-400 hover:text-slate-100 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm pt-1">
                <label className="flex items-center gap-2 text-slate-350 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded-[4px] border-surface-600 bg-surface-800 text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
                  />
                  <span>Remember for 30 days</span>
                </label>
                <a
                  href="#"
                  className="font-semibold text-slate-350 hover:text-slate-100 transition-colors"
                >
                  Forgot password?
                </a>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full btn-primary justify-center py-3 mt-3 text-white rounded-[4px] hover:bg-slate-350 transition-colors flex items-center text-base font-semibold"
              >
                {isSubmitting ? (
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>Sign in</span>
                )}
              </button>
            </form>

            {/* Quick Test Credentials collapsible details */}
            <details className="group border border-surface-600 rounded-[8px] bg-surface-700 overflow-hidden transition-all duration-200">
              <summary className="flex items-center justify-between px-4 py-3.5 text-xs font-semibold text-slate-305 cursor-pointer hover:bg-surface-600/30 select-none">
                <span>Quick Test Credentials</span>
                <span className="transition-transform duration-200 group-open:rotate-180 text-slate-400">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </span>
              </summary>
              <div className="px-5 pb-4 pt-1.5 text-xs text-slate-400 space-y-2.5 border-t border-surface-600/40">
                <div>
                  <p className="font-bold text-slate-300">Operator Portal:</p>
                  <p className="font-mono text-slate-100 mt-0.5">operator@paki.co.tz</p>
                </div>
                <div>
                  <p className="font-bold text-slate-300">Super Admin Portal:</p>
                  <p className="font-mono text-slate-100 mt-0.5">admin@paki.co.tz</p>
                </div>
                <div>
                  <p className="font-bold text-slate-300">Default Password:</p>
                  <p className="font-mono text-slate-100 mt-0.5">password123</p>
                </div>
              </div>
            </details>
          </div>

          {/* Footer Rights */}
          <div className="text-[11px] text-slate-400 md:mt-0 select-none">
            © 2026 Paki Technologies. All rights reserved.
          </div>

          {/* App Store & Play Store Download Links (Only shown on mobile) */}
          <div className="block md:hidden border-t border-surface-600 pt-6 space-y-3 mt-6">
            <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              <Smartphone className="w-4 h-4" />
              <span>Download Driver App</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <a
                href="https://www.apple.com/app-store/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-3 py-2 border border-surface-600 rounded-[4px] hover:bg-surface-700 transition duration-155 text-[11px] font-semibold text-slate-350"
              >
                App Store
              </a>
              <a
                href="https://play.google.com/store"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 px-3 py-2 border border-surface-600 rounded-[4px] hover:bg-surface-700 transition duration-155 text-[11px] font-semibold text-slate-350"
              >
                Play Store
              </a>
            </div>
          </div>
        </div>

        {/* Right Column - Marketing App Promo (50% Width on desktop, hidden on mobile) */}
        <div className="hidden md:flex w-[50%] bg-[#0F172A] p-8 md:p-10 flex-col justify-between relative overflow-hidden rounded-[12px] text-white select-none">
          {/* Parking background image */}
          <div
            className="absolute inset-0 bg-cover bg-center opacity-[0.85] pointer-events-none"
            style={{ backgroundImage: 'url("/screen.png")' }}
          />
          {/* Dark gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black/80 pointer-events-none" />

          {/* Grid Background Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:2.5rem_2.5rem] pointer-events-none" />

          {/* Neon/Soft Radial Brand Glow */}
          <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-brand-400/20 blur-[60px] pointer-events-none" />

          {/* Top Logo Watermark */}
          <div className="flex justify-end relative z-10">
            <div className="w-12 h-12 bg-white/10 rounded-[8px] border border-white/15 flex items-center justify-center backdrop-blur-md">
              <svg
                className="w-8 h-8"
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
            </div>
          </div>

          {/* Main Content Info */}
          <div className="relative z-10 text-center md:text-left mt-2 p-6 md:p-8 rounded-[12px] bg-black/70 border border-white/10 backdrop-blur-md max-w-md space-y-5">
            <h2 className="text-2xl md:text-3xl font-bold font-headline tracking-tight text-white">
              Paki Driver Companion
            </h2>
            <p className="text-sm md:text-base text-slate-700 leading-relaxed">
              No more driving around looking for a space. Reserve a parking spot, pay instantly via
              mobile money, and navigate straight to your bay.
            </p>

            {/* Social Proof active users */}
            <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-[8px] p-2.5 max-w-[250px]">
              <div className="flex -space-x-1.5">
                <span className="w-5 h-5 rounded-full border border-slate-900 bg-slate-700 flex items-center justify-center text-[6px] font-bold">
                  JD
                </span>
                <span className="w-5 h-5 rounded-full border border-slate-900 bg-brand-600 flex items-center justify-center text-[6px] font-bold">
                  AS
                </span>
                <span className="w-5 h-5 rounded-full border border-slate-900 bg-slate-600 flex items-center justify-center text-[6px] font-bold">
                  MK
                </span>
              </div>
              <div className="text-left leading-tight">
                <p className="text-[9px] font-semibold text-slate-700">Join 12,000+ drivers</p>
                <p className="text-[7px] text-slate-600">Dar es Salaam's smart parking network</p>
              </div>
            </div>
          </div>

          {/* Store Badges at bottom */}
          <div className="relative z-10 flex gap-3 mt-6 border-t border-white/10 pt-6">
            <a
              href="https://www.apple.com/app-store/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border border-white/10 rounded-[4px] bg-white/5 hover:bg-white/10 transition-colors text-xs font-semibold text-slate-700"
            >
              <svg className="w-4 h-4 shrink-0 fill-current text-white" viewBox="0 0 24 24">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.21.67-2.93 1.49-.62.69-1.16 1.84-1.01 2.96 1.1.09 2.23-.58 2.95-1.39z" />
              </svg>
              <div className="text-left leading-tight select-none">
                <p className="text-[6px] text-slate-600 font-normal uppercase">Download on the</p>
                <p className="text-[8px] font-bold text-white">App Store</p>
              </div>
            </a>
            <a
              href="https://play.google.com/store"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 border border-white/10 rounded-[4px] bg-white/5 hover:bg-white/10 transition-colors text-xs font-semibold text-slate-700"
            >
              <svg className="w-4 h-4 shrink-0 fill-current text-white" viewBox="0 0 24 24">
                <path d="M3.609 1.814L13.792 12 3.609 22.186A2.285 2.285 0 0 1 3 20.57V3.43c0-.687.22-1.314.609-1.616zM15.208 13.416l2.916-1.686c.928-.537.928-1.923 0-2.46L15.208 7.584 12.375 10.417l2.833 2.999zM4.773 1.098l10.985 6.353-2.923 3.098L4.773 1.098zm0 21.804l8.062-8.536 2.923 3.098L4.773 22.902z" />
              </svg>
              <div className="text-left leading-tight select-none">
                <p className="text-[6px] text-slate-600 font-normal uppercase">Get it on</p>
                <p className="text-[8px] font-bold text-white">Google Play</p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
