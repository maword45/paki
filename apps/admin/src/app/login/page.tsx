'use client';

import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Car, Lock, Mail, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@paki.co.tz');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    <div className="min-h-screen bg-surface-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background ambient glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Card Wrapper */}
      <div className="w-full max-w-md bg-surface-800/80 backdrop-blur-xl border border-surface-600 rounded-2xl p-8 shadow-2xl space-y-6 relative z-10">
        {/* Header Logo & Slogan */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-brand-500 flex items-center justify-center mx-auto shadow-lg shadow-brand-900/30">
            <Car className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Welcome to Paki</h1>
          <p className="text-sm text-slate-400">Smart Parking System Administrator Portal</p>
        </div>

        {error && (
          <div className="flex items-center gap-2.5 bg-red-650/10 border border-red-600/20 text-red-500 p-3 rounded-xl text-xs font-semibold">
            <AlertCircle className="w-6 h-6 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Credentials Tip */}
        <div className="bg-surface-700/50 border border-surface-600 rounded-xl p-4 text-xs text-slate-400 space-y-1">
          <p className="font-bold text-slate-350">Quick Test Credentials:</p>
          <p>
            Email: <span className="font-mono text-slate-200">admin@paki.co.tz</span> (Super Admin)
          </p>
          <p>
            Password: <span className="font-mono text-slate-200">password123</span>
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 w-6 h-6 text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-11 pr-4 py-2.5 rounded-lg bg-surface-700 border border-surface-500 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                placeholder="admin@paki.co.tz"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-2.5 w-6 h-6 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-11 pr-4 py-2.5 rounded-lg bg-surface-700 border border-surface-500 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full btn-primary justify-center py-2.5 mt-2"
          >
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>Access System Admin Portal</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
