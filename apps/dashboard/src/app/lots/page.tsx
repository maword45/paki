'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '../../lib/api';
import { Lot } from '@paki/shared-types';
import { formatTZS } from '@paki/shared-utils';
import { MapPin, Plus, Camera, Sliders, ArrowUpRight } from 'lucide-react';

export default function LotsPage() {
  const [lots, setLots] = useState<Lot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.lots.list().then((res) => {
      setLots(res);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div className="space-y-2 w-1/3">
            <div className="h-6 skeleton w-full" />
            <div className="h-3.5 skeleton w-2/3" />
          </div>
          <div className="w-36 h-10 skeleton" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="card h-80 flex flex-col justify-between p-5 border border-surface-600 bg-surface-800"
            >
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="h-5 skeleton w-2/3" />
                  <div className="h-3.5 skeleton w-1/2" />
                </div>
                <div className="space-y-2 pt-2">
                  <div className="h-3 skeleton w-1/3" />
                  <div className="h-2 skeleton w-full" />
                </div>
              </div>
              <div className="border-t border-surface-600 pt-4 flex gap-4">
                <div className="h-8 skeleton w-1/2" />
                <div className="h-8 skeleton w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in relative">
      {/* Background ambient glows */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-brand-500/5 rounded-full blur-[80px] pointer-events-none animate-pulse-slow" />
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Parking Lots</h1>
          <p className="text-xs text-slate-500 mt-1">
            Registered operator properties, camera zones, and billing configurations.
          </p>
        </div>

        <button className="btn-primary">
          <Plus className="w-6 h-6" />
          <span>Onboard New Lot</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {lots.map((lot) => {
          const occupied = lot.totalSlots - lot.availableSlots;
          const statusRate = Math.round((occupied / lot.totalSlots) * 100);

          return (
            <div
              key={lot.id}
              className="card flex flex-col justify-between h-80 relative overflow-hidden group"
            >
              {/* Header Info */}
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-slate-200 group-hover:text-brand-500 transition-colors">
                      {lot.name}
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1.5">
                      <MapPin className="w-5.5 h-5.5 text-slate-400" />
                      <span>{lot.address.split(',')[0]}</span>
                    </p>
                  </div>
                  <span className="badge-available">{lot.isActive ? 'Active' : 'Offline'}</span>
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5 pt-2">
                  <div className="flex justify-between text-xs font-mono text-slate-400">
                    <span>Available Spaces</span>
                    <span>
                      {lot.availableSlots} / {lot.totalSlots}
                    </span>
                  </div>
                  <div className="h-2 w-full bg-surface-650 rounded-[4px] overflow-hidden">
                    <div
                      className={`h-full rounded-[4px] transition-all duration-500 ${statusRate > 85 ? 'bg-red-500' : statusRate > 60 ? 'bg-amber-500' : 'bg-brand-500'}`}
                      style={{ width: `${statusRate}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Lot specifics */}
              <div className="border-t border-surface-600 pt-4 grid grid-cols-2 gap-4 text-xs font-mono text-slate-400">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase">Hourly Rate</p>
                  <p className="font-bold text-slate-200 mt-1">{formatTZS(lot.hourlyRate)}/hr</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase">Camera Feeds</p>
                  <p className="font-bold text-slate-200 mt-1 flex items-center gap-1.5">
                    <Camera className="w-5.5 h-5.5 text-slate-500" />
                    <span>3 active nodes</span>
                  </p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-4 flex gap-2">
                <Link href={`/lots/${lot.id}/slots`} className="flex-1">
                  <button className="w-full btn-primary justify-center text-xs py-2">
                    <span>View Slot Map</span>
                    <ArrowUpRight className="w-5.5 h-5.5" />
                  </button>
                </Link>

                <button className="btn-ghost border border-surface-600 px-3 hover:bg-surface-700">
                  <Sliders className="w-6 h-6 text-slate-400" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
