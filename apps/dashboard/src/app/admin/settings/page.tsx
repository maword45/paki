'use client';

import React, { useState } from 'react';
import { Camera, ShieldCheck, Wallet, Check } from 'lucide-react';

export default function AdminSettingsPage() {
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('Settings updated successfully!');
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  return (
    <div className="max-w-4xl space-y-6 animate-fade-in relative">
      {/* Background ambient glows */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none animate-pulse-slow" />
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Global Settings</h1>
        <p className="text-xs text-slate-500 mt-1">
          Adjust platform rates, register camera RTSP streams, and manage mobile money keys
          globally.
        </p>
      </div>

      {successMsg && (
        <div className="bg-indigo-500/15 border border-indigo-500/20 text-indigo-500 p-4 rounded-[4px] text-xs font-semibold flex items-center gap-2">
          <Check className="w-6 h-6 text-indigo-500" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Base Tariff Config */}
        <div className="card space-y-4 border border-surface-600">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2.5">
            <Wallet className="w-6.5 h-6.5 text-indigo-500" />
            <span>Tariff & Pricing Rules</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Default Hourly Rate (TZS)
              </label>
              <input type="number" defaultValue={2000} className="input" />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Grace Period (Minutes)
              </label>
              <input type="number" defaultValue={15} className="input" />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Overstay Fine Multiplier
              </label>
              <input type="number" step="0.1" defaultValue={1.5} className="input" />
            </div>
          </div>
        </div>

        {/* Camera Nodes */}
        <div className="card space-y-4 border border-surface-600">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2.5">
            <Camera className="w-6.5 h-6.5 text-indigo-500" />
            <span>Camera Node Configurations</span>
          </h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-surface-600 pb-3 last:border-0 last:pb-0">
              <div>
                <p className="font-bold text-slate-200 text-xs">Oysterbay Cam Node 1 (CAM_01)</p>
                <p className="text-[10px] font-mono text-slate-500">
                  rtsp://192.168.1.100:554/stream1
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                <span className="text-[10px] font-semibold text-indigo-500 uppercase tracking-wider">
                  Connected
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between border-b border-surface-600 pb-3 last:border-0 last:pb-0">
              <div>
                <p className="font-bold text-slate-200 text-xs">Mlimani City Gate Cam (CAM_02)</p>
                <p className="text-[10px] font-mono text-slate-500">
                  rtsp://192.168.1.102:554/stream1
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-indigo-500" />
                <span className="text-[10px] font-semibold text-indigo-500 uppercase tracking-wider">
                  Connected
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Money Provider Secrets */}
        <div className="card space-y-4 border border-surface-600">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2.5">
            <ShieldCheck className="w-6.5 h-6.5 text-indigo-500" />
            <span>Mobile Money API Integration</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                AzamPay Client ID
              </label>
              <input
                type="text"
                defaultValue="azam-prod-paki-4241928"
                className="input font-mono text-slate-300"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                AzamPay HMAC Secret Key
              </label>
              <input
                type="password"
                defaultValue="supersecretkeyfortanzaniampesa"
                className="input font-mono text-slate-300"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Selcom Vendor ID
              </label>
              <input
                type="text"
                defaultValue="selcom-paki-vendor"
                className="input font-mono text-slate-300"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Selcom Secret Key
              </label>
              <input
                type="password"
                defaultValue="selcomsecretkeyhash"
                className="input font-mono text-slate-300"
              />
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2">
          <button type="submit" className="btn-admin px-8 py-2.5">
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
}
