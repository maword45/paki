'use client';

import React, { useState } from 'react';
import { Building2, Plus, Mail, Percent, Layers, Check } from 'lucide-react';

interface Tenant {
  id: string;
  name: string;
  email: string;
  commissionRate: number;
  lotCount: number;
  isActive: boolean;
}

export default function TenantsPage() {
  const [tenants, setTenants] = useState<Tenant[]>([
    {
      id: 'ten-1',
      name: 'Oysterbay Mall Authority',
      email: 'finance@oysterbaymall.co.tz',
      commissionRate: 5,
      lotCount: 2,
      isActive: true,
    },
    {
      id: 'ten-2',
      name: 'Kariakoo Market Authority',
      email: 'ops@kariakoo.go.tz',
      commissionRate: 3.5,
      lotCount: 1,
      isActive: true,
    },
    {
      id: 'ten-3',
      name: 'Mlimani City Holdings',
      email: 'leasing@mlimanicity.co.tz',
      commissionRate: 5,
      lotCount: 1,
      isActive: true,
    },
  ]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [commissionRate, setCommissionRate] = useState(5);
  const [success, setSuccess] = useState(false);

  const handleAddTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    const newTenant: Tenant = {
      id: `ten-${Date.now()}`,
      name,
      email,
      commissionRate,
      lotCount: 0,
      isActive: true,
    };

    setTenants((prev) => [...prev, newTenant]);
    setName('');
    setEmail('');
    setCommissionRate(5);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 animate-fade-in relative">
      {/* Background ambient glows */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none animate-pulse-slow" />
      {/* Tenants Table */}
      <div className="lg:col-span-2 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Operator Tenants</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage contract commissions, active parking properties, and billing splits for tenant
            organizations.
          </p>
        </div>

        {success && (
          <div className="bg-indigo-500/15 border border-indigo-500/20 text-indigo-500 p-4 rounded-[4px] text-xs font-semibold flex items-center gap-2">
            <Check className="w-5 h-5 text-indigo-500" />
            <span>Tenant onboarded successfully!</span>
          </div>
        )}

        <div className="card p-0 overflow-x-auto border border-surface-600">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-surface-700/50 border-b border-surface-600 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="p-4">Tenant Company</th>
                <th className="p-4">Billing Contact</th>
                <th className="p-4">Commission Rate</th>
                <th className="p-4">Lots Owned</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-600 text-slate-350">
              {tenants.map((t) => (
                <tr key={t.id} className="hover:bg-surface-700/30 transition-colors">
                  <td className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-[4px] bg-indigo-500/10 flex items-center justify-center text-indigo-500 border border-indigo-500/20">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-200">{t.name}</p>
                      <p className="text-[10px] text-slate-500 font-mono">ID: {t.id}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-1.5 text-slate-350 font-medium">
                      <Mail className="w-5 h-5 text-slate-400" />
                      <span>{t.email}</span>
                    </div>
                  </td>
                  <td className="p-4 font-mono font-bold text-indigo-550">
                    <div className="flex items-center gap-1">
                      <Percent className="w-4 h-4 text-indigo-500" />
                      <span>{t.commissionRate}% commission</span>
                    </div>
                  </td>
                  <td className="p-4 font-mono text-slate-200">
                    <div className="flex items-center gap-1">
                      <Layers className="w-4 h-4 text-slate-400" />
                      <span>{t.lotCount} parking lots</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-indigo-500/15 text-indigo-500 text-xs font-semibold border border-indigo-500/20">
                      {t.isActive ? 'Active Contract' : 'Suspended'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Onboard Tenant Form */}
      <div className="lg:col-span-1 space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-200">Onboard Tenant</h2>
          <p className="text-xs text-slate-500 mt-1">Register a new parking operator partner.</p>
        </div>

        <div className="card border border-surface-600">
          <form onSubmit={handleAddTenant} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Tenant Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Mlimani City Holdings"
                className="input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Billing Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ops@tenantdomain.co.tz"
                className="input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Platform Commission Fee (%)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                required
                value={commissionRate}
                onChange={(e) => setCommissionRate(parseFloat(e.target.value))}
                className="input font-mono"
              />
            </div>

            <button type="submit" className="w-full btn-admin justify-center text-xs py-2.5 mt-2">
              <Plus className="w-5.5 h-5.5" />
              <span>Onboard Tenant Contract</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
