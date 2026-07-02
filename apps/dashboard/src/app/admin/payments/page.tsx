'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import { Payment, PaymentStatus } from '@paki/shared-types';
import { formatTZS, formatEAT } from '@paki/shared-utils';
import {
  CreditCard,
  DollarSign,
  CheckCircle,
  AlertTriangle,
  ArrowDownLeft,
  Search,
  RefreshCw,
} from 'lucide-react';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.payments.list().then((res) => {
      setPayments(res);
      setLoading(false);
    });
  }, []);

  const getStatusBadge = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.CONFIRMED:
        return 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-500 text-xs font-semibold border border-indigo-500/20';
      case PaymentStatus.PENDING:
      case PaymentStatus.PROCESSING:
        return 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-xs font-semibold border border-amber-500/20';
      case PaymentStatus.FAILED:
        return 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-500/10 text-red-500 text-xs font-semibold border border-red-500/20';
      case PaymentStatus.REFUNDED:
        return 'inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-500/10 text-slate-400 text-xs font-semibold border border-slate-500/20';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div className="space-y-2 w-1/3">
            <div className="h-6 skeleton w-full" />
            <div className="h-3.5 skeleton w-2/3" />
          </div>
          <div className="w-24 h-10 skeleton" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="card h-28 flex flex-col justify-between p-5 border border-surface-600 bg-surface-800"
            >
              <div className="h-3 skeleton w-1/2" />
              <div className="h-6 skeleton w-2/3" />
            </div>
          ))}
        </div>

        <div className="card p-0 overflow-hidden border border-surface-600 bg-surface-800">
          <div className="h-10 w-full bg-surface-700/50 skeleton rounded-b-none" />
          <div className="p-4 space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="flex justify-between items-center gap-4 py-2.5 border-b border-surface-600 last:border-0 last:pb-0"
              >
                <div className="h-4 skeleton w-1/4" />
                <div className="h-4 skeleton w-20" />
                <div className="h-4 skeleton w-16" />
                <div className="h-4 skeleton w-1/3" />
                <div className="h-5 skeleton w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const confirmedSum = payments
    .filter((p) => p.status === PaymentStatus.CONFIRMED)
    .reduce((sum, p) => sum + p.amount, 0);

  const successRate = payments.length
    ? Math.round(
        (payments.filter((p) => p.status === PaymentStatus.CONFIRMED).length / payments.length) *
          100,
      )
    : 0;

  return (
    <div className="space-y-6 animate-fade-in relative">
      {/* Background ambient glows */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none animate-pulse-slow" />
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Consolidated Ledger</h1>
          <p className="text-xs text-slate-500 mt-1">
            Global audit logs for AzamPay, Selcom, and Pesapal integrations across all operator
            tenants.
          </p>
        </div>

        <button className="btn-admin">
          <ArrowDownLeft className="w-6 h-6" />
          <span>Export Ledger CSV</span>
        </button>
      </div>

      {/* Transaction stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="stat-card border border-surface-600">
          <span className="stat-label">Total Cash Collections</span>
          <div className="flex items-baseline gap-2">
            <span className="stat-value text-slate-100">{formatTZS(confirmedSum)}</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono">
            Today's settled digital parking fees
          </p>
        </div>

        <div className="stat-card border border-surface-600">
          <span className="stat-label">Selcom/AzamPay API Success Rate</span>
          <div className="flex items-baseline gap-2">
            <span className="stat-value text-indigo-500">{successRate}%</span>
            <span className="text-xs text-slate-500 font-mono">({payments.length} requests)</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono">No latency or API failures logged</p>
        </div>

        <div className="stat-card border border-surface-600">
          <span className="stat-label">Pending Payout Ledger</span>
          <span className="stat-value text-amber-500">{formatTZS(124000)}</span>
          <p className="text-xs text-slate-500 mt-2 font-mono">Awaiting provider auto-settlement</p>
        </div>
      </div>

      {/* Transactions list */}
      <div className="card space-y-4 border border-surface-600">
        <div className="flex justify-between items-center border-b border-surface-600 pb-4">
          <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
            Transaction Ledger Log
          </h2>

          <div className="flex gap-2">
            <button className="btn-ghost text-xs">
              <RefreshCw className="w-5 h-5 mr-1" /> Sync Ledger
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-surface-700/50 border-b border-surface-600 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="p-4">Transaction ID</th>
                <th className="p-4">Reservation ID</th>
                <th className="p-4">Settled At</th>
                <th className="p-4">Provider</th>
                <th className="p-4">Reference No</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Amount (TZS)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-600 text-slate-330">
              {payments.map((pay) => (
                <tr key={pay.id} className="hover:bg-surface-700/30 transition-colors">
                  <td className="p-4 font-mono font-semibold text-slate-200">{pay.id}</td>
                  <td className="p-4 font-mono text-slate-400">{pay.reservationId}</td>
                  <td className="p-4 font-mono">{formatEAT(pay.createdAt)}</td>
                  <td className="p-4 font-bold text-slate-300 uppercase">{pay.provider}</td>
                  <td className="p-4 font-mono text-slate-500">{pay.providerRef || 'N/A'}</td>
                  <td className="p-4">
                    <span className={getStatusBadge(pay.status)}>{pay.status}</span>
                  </td>
                  <td className="p-4 font-bold text-slate-200 text-right font-mono">
                    {formatTZS(pay.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
