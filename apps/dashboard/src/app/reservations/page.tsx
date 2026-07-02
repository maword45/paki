'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Reservation, ReservationStatus } from '@paki/shared-types';
import { formatEAT, formatTZS } from '@paki/shared-utils';
import { QrCode, Search, CheckCircle, Clock, AlertCircle } from 'lucide-react';

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [qrCodeInput, setQrCodeInput] = useState('');
  const [validationResult, setValidationResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    api.reservations.list().then((res) => {
      setReservations(res);
      setLoading(false);
    });
  }, []);

  const handleValidateQR = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrCodeInput.trim()) return;

    const matched = reservations.find((r) => r.qrCode.toLowerCase() === qrCodeInput.toLowerCase());

    if (matched) {
      // update reservation status to ACTIVE on check-in
      setReservations((prev) =>
        prev.map((r) => (r.id === matched.id ? { ...r, status: ReservationStatus.ACTIVE } : r)),
      );
      setValidationResult({
        success: true,
        message: `Booking verified! Slot ${matched.slotId.split('-').pop()?.toUpperCase()} is active. Check-in successful.`,
      });
    } else {
      setValidationResult({
        success: false,
        message: 'Invalid QR Reference. Code does not exist or has expired.',
      });
    }
    setQrCodeInput('');
  };

  const getStatusBadge = (status: ReservationStatus) => {
    switch (status) {
      case ReservationStatus.PENDING:
        return 'badge-reserved';
      case ReservationStatus.ACTIVE:
        return 'badge-available';
      case ReservationStatus.COMPLETED:
        return 'badge-occupied';
      case ReservationStatus.CANCELLED:
      case ReservationStatus.EXPIRED:
      case ReservationStatus.NO_SHOW:
        return 'badge-occupied bg-red-500/10 text-red-500';
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 animate-fade-in">
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-2 w-1/3">
            <div className="h-6 skeleton w-full" />
            <div className="h-3.5 skeleton w-2/3" />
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
                  <div className="h-4 skeleton w-16" />
                  <div className="h-4 skeleton w-1/3" />
                  <div className="h-5 skeleton w-16" />
                  <div className="h-4 skeleton w-12" />
                  <div className="h-4 skeleton w-20" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="col-span-1 space-y-6 lg:pt-14">
          <div className="card h-[280px] p-5 space-y-4 border border-surface-600 bg-surface-800">
            <div className="h-5 skeleton w-1/3" />
            <div className="space-y-3 pt-2">
              <div className="h-3.5 skeleton w-1/4" />
              <div className="h-10 skeleton w-full animate-pulse" />
              <div className="h-10 skeleton w-full animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 animate-fade-in relative">
      {/* Background ambient glows */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-brand-500/5 rounded-full blur-[80px] pointer-events-none animate-pulse-slow" />
      {/* Reservations Table */}
      <div className="lg:col-span-2 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Reservations</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time tracking of driver bookings, slots allocation, and entry logs.
          </p>
        </div>

        <div className="card overflow-x-auto p-0">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-surface-700/50 border-b border-surface-600 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="p-4">Booking ID</th>
                <th className="p-4">Slot Label</th>
                <th className="p-4">Duration</th>
                <th className="p-4">Status</th>
                <th className="p-4">Cost</th>
                <th className="p-4">QR Code</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-600 text-slate-300">
              {reservations.map((res) => (
                <tr key={res.id} className="hover:bg-surface-700/30 transition-colors">
                  <td className="p-4 font-mono font-semibold text-slate-200">#{res.id}</td>
                  <td className="p-4 font-bold text-brand-400 font-mono">
                    {res.slotId.split('-').pop()?.toUpperCase()}
                  </td>
                  <td className="p-4 space-y-0.5">
                    <p className="font-medium text-slate-200">
                      {formatEAT(res.startAt, 'HH:mm')} - {formatEAT(res.endAt, 'HH:mm')}
                    </p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {formatEAT(res.startAt, 'dd MMM')}
                    </p>
                  </td>
                  <td className="p-4">
                    <span className={getStatusBadge(res.status)}>{res.status}</span>
                  </td>
                  <td className="p-4 font-semibold text-slate-200">{formatTZS(res.totalAmount)}</td>
                  <td className="p-4 font-mono text-[10px] text-slate-500">{res.qrCode}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* QR Code Gate Validator Terminal */}
      <div className="lg:col-span-1 space-y-6">
        <div>
          <h2 className="text-lg font-bold text-slate-200">Gate Check-in</h2>
          <p className="text-xs text-slate-500 mt-1">Manual entry gate validation terminal.</p>
        </div>

        <div className="card space-y-6">
          <div className="w-16 h-16 rounded-[4px] bg-brand-500/10 flex items-center justify-center text-brand-500 mx-auto">
            <QrCode className="w-10 h-10" />
          </div>

          <form onSubmit={handleValidateQR} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                QR Reference Code
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-6 h-6 text-slate-500" />
                <input
                  type="text"
                  value={qrCodeInput}
                  onChange={(e) => setQrCodeInput(e.target.value)}
                  placeholder="e.g. QR-RES-001-XYZ"
                  className="input pl-11 py-2.5"
                />
              </div>
            </div>

            <button type="submit" className="w-full btn-primary justify-center text-xs py-2.5">
              <span>Validate Check-in</span>
            </button>
          </form>

          {validationResult && (
            <div
              className={`p-4 rounded-[4px] flex items-start gap-2.5 text-xs font-medium border animate-fade-in ${
                validationResult.success
                  ? 'bg-brand-500/10 border-brand-500/20 text-brand-500'
                  : 'bg-red-500/10 border-red-500/20 text-red-500'
              }`}
            >
              {validationResult.success ? (
                <CheckCircle className="w-7 h-7 shrink-0 text-brand-500" />
              ) : (
                <AlertCircle className="w-7 h-7 shrink-0 text-red-500" />
              )}
              <div className="space-y-0.5">
                <p className="font-bold">
                  {validationResult.success ? 'Success' : 'Validation Failed'}
                </p>
                <p className="text-slate-400 font-normal leading-relaxed">
                  {validationResult.message}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
