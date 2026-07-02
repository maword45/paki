'use client';

import React, { useState } from 'react';
import { FileSpreadsheet, Search, RefreshCw, AlertTriangle, ShieldCheck, Info } from 'lucide-react';
import { formatEAT } from '@paki/shared-utils';

interface AuditTrail {
  id: string;
  service: string;
  action: string;
  actor: string;
  details: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  createdAt: Date;
}

export default function AuditTrailPage() {
  const [logs, setLogs] = useState<AuditTrail[]>([
    {
      id: 'evt-001',
      service: 'tenant-service',
      action: 'TENANT_ONBOARDED',
      actor: 'admin@paki.co.tz',
      details: 'Onboarded Oysterbay Mall Authority (contract commission 5.0%)',
      severity: 'INFO',
      createdAt: new Date(Date.now() - 15 * 60 * 1000), // 15m ago
    },
    {
      id: 'evt-002',
      service: 'auth-service',
      action: 'USER_ROLE_PROMOTED',
      actor: 'admin@paki.co.tz',
      details: 'Promoted user amani.musa@paki.co.tz to role OPERATOR',
      severity: 'INFO',
      createdAt: new Date(Date.now() - 35 * 60 * 1000), // 35m ago
    },
    {
      id: 'evt-003',
      service: 'payment-service',
      action: 'WEBHOOK_SECRET_ROTATED',
      actor: 'sys-cron',
      details: 'Rotated Selcom callback HMAC secret validation hashes',
      severity: 'WARNING',
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4h ago
    },
    {
      id: 'evt-004',
      service: 'tenant-service',
      action: 'TARIFF_MODIFIED',
      actor: 'admin@paki.co.tz',
      details: 'Adjusted Oysterbay Mall Slot A-01 tariff: TZS 2,000 to TZS 2,500/hr',
      severity: 'WARNING',
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6h ago
    },
    {
      id: 'evt-005',
      service: 'api-gateway',
      action: 'RATE_LIMIT_OVERRIDE',
      actor: 'superadmin@paki.co.tz',
      details: 'Increased maximum requests/min to 500 for tenant Oysterbay',
      severity: 'CRITICAL',
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    },
  ]);

  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSyncLogs = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };

  const getSeverityBadge = (sev: 'INFO' | 'WARNING' | 'CRITICAL') => {
    switch (sev) {
      case 'INFO':
        return 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20';
      case 'WARNING':
        return 'bg-amber-500/10 text-amber-500 border border-amber-500/20';
      case 'CRITICAL':
        return 'bg-red-500/10 text-red-500 border border-red-500/20';
    }
  };

  const filteredLogs = logs.filter((log) => {
    const term = searchQuery.toLowerCase();
    return (
      log.action.toLowerCase().includes(term) ||
      log.details.toLowerCase().includes(term) ||
      log.actor.toLowerCase().includes(term) ||
      log.service.toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6 animate-fade-in relative">
      {/* Background ambient glows */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none animate-pulse-slow" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">System Audit Trail</h1>
          <p className="text-xs text-slate-500 mt-1">
            Tamper-proof ledger logs of global administrative updates, service configurations, and
            role changes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-64">
            <Search className="absolute left-3 top-2.5 w-5 h-5 text-slate-550" />
            <input
              type="text"
              placeholder="Search logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-[4px] bg-surface-800 border border-surface-600 text-xs text-slate-200 placeholder-slate-555 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <button
            onClick={handleSyncLogs}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-[4px] bg-surface-800 border border-surface-600 text-slate-350 hover:text-slate-100 font-medium text-sm transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            <RefreshCw className={`w-5.5 h-5.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="card p-0 overflow-x-auto border border-surface-600">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-surface-700/50 border-b border-surface-600 text-slate-400 font-semibold uppercase tracking-wider">
              <th className="p-4">Event ID</th>
              <th className="p-4">Service</th>
              <th className="p-4">Action Event</th>
              <th className="p-4">Actor</th>
              <th className="p-4">Details</th>
              <th className="p-4">Severity</th>
              <th className="p-4">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-600 text-slate-350">
            {filteredLogs.map((log) => (
              <tr key={log.id} className="hover:bg-surface-700/30 transition-colors">
                <td className="p-4 font-mono font-semibold text-slate-200">#{log.id}</td>
                <td className="p-4 font-mono text-slate-400">{log.service}</td>
                <td className="p-4 font-mono font-bold text-slate-200">{log.action}</td>
                <td className="p-4 font-semibold text-slate-350">{log.actor}</td>
                <td
                  className="p-4 max-w-xs truncate text-slate-300 font-medium"
                  title={log.details}
                >
                  {log.details}
                </td>
                <td className="p-4">
                  <span
                    className={`px-2 py-0.5 rounded-[4px] text-[9px] font-bold uppercase tracking-wider ${getSeverityBadge(log.severity)}`}
                  >
                    {log.severity}
                  </span>
                </td>
                <td className="p-4 font-mono">{formatEAT(log.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
