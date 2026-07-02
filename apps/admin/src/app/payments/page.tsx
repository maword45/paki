'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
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

export default function PaymentsPage() {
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
        return 'badge-available';
      case PaymentStatus.PENDING:
      case PaymentStatus.PROCESSING:
        return 'badge-reserved';
      case PaymentStatus.FAILED:
        return 'badge-occupied bg-red-500/10 text-red-500';
      case PaymentStatus.REFUNDED:
        return 'badge-occupied bg-slate-500/10 text-slate-400';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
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
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Payments & Ledger</h1>
          <p className="text-xs text-slate-500 mt-1">
            Audit logs for AzamPay, Selcom, and Pesapal integrations.
          </p>
        </div>

        <button className="btn-primary">
          <ArrowDownLeft className="w-6 h-6" />
          <span>Export Ledger CSV</span>
        </button>
      </div>

      {/* Transaction stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="stat-card">
          <span className="stat-label">Total Cash Collections</span>
          <div className="flex items-baseline gap-2">
            <span className="stat-value text-slate-100">{formatTZS(confirmedSum)}</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono">
            Today's settled digital parking fees
          </p>
        </div>

        <div className="stat-card">
          <span className="stat-label">Selcom/AzamPay API Success Rate</span>
          <div className="flex items-baseline gap-2">
            <span className="stat-value text-brand-500">{successRate}%</span>
            <span className="text-xs text-slate-500 font-mono">({payments.length} requests)</span>
          </div>
          <p className="text-xs text-slate-500 mt-2 font-mono">No latency or API failures logged</p>
        </div>

        <div className="stat-card">
          <span className="stat-label">Pending Payout Ledger</span>
          <span className="stat-value text-amber-500">{formatTZS(124000)}</span>
          <p className="text-xs text-slate-500 mt-2 font-mono">Awaiting provider auto-settlement</p>
        </div>
      </div>

      {/* Transactions list */}
      <div className="card space-y-4">
        <div className="flex justify-between items-center border-b border-surface-600 pb-4">
          <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider">
            Transaction Ledger Log
          </h2>

          <div className="flex gap-2">
            <button className="btn-ghost border border-surface-600 px-3 py-1.5 text-xs text-slate-400 hover:text-slate-200">
              <RefreshCw className="w-5.5 h-5.5 mr-1" /> Sync Ledger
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
            <tbody className="divide-y divide-surface-600 text-slate-300">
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
