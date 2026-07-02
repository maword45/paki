'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '../../../../lib/api';
import { Slot, Lot, SlotStatus, WsSlotUpdate } from '@paki/shared-types';
import SlotGrid from '../../../../components/SlotGrid';
import { useWebSocket } from '../../../../hooks/useWebSocket';
import { Camera, MapPin, ChevronLeft, LayoutGrid, CheckSquare, RefreshCw } from 'lucide-react';

export default function LotSlotsMapPage() {
  const params = useParams();
  const router = useRouter();
  const lotId = (params?.id as string) || 'lot-dar-free-market';

  const [lot, setLot] = useState<Lot | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch initial data
  useEffect(() => {
    setLoading(true);
    Promise.all([api.lots.get(lotId), api.slots.listForLot(lotId)])
      .then(([lotRes, slotsRes]) => {
        setLot(lotRes);
        setSlots(slotsRes);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [lotId]);

  // Handle incoming live slot updates from websocket or simulation
  const handleSlotUpdate = useCallback((update: WsSlotUpdate) => {
    setSlots((prevSlots) =>
      prevSlots.map((slot) =>
        slot.id === update.slotId ? { ...slot, status: update.status } : slot,
      ),
    );

    // Also update lot available count
    setLot((prevLot) => {
      if (!prevLot) return null;
      return {
        ...prevLot,
        availableSlots: update.availableCount ?? prevLot.availableSlots,
      };
    });
  }, []);

  // Initialize WebSocket connection
  const { connected } = useWebSocket(lotId, handleSlotUpdate);

  // Handler for manual status changes
  const handleManualOverride = (slotId: string, newStatus: SlotStatus) => {
    // Optimistically update locally
    setSlots((prevSlots) =>
      prevSlots.map((slot) => (slot.id === slotId ? { ...slot, status: newStatus } : slot)),
    );

    // Call REST endpoint (in mock mode, this is simulated)
    console.log(`Manual override slot ${slotId} to ${newStatus}`);
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4 w-1/3">
            <div className="w-10 h-10 rounded-[4px] skeleton shrink-0" />
            <div className="space-y-2 w-full">
              <div className="h-5 skeleton w-2/3" />
              <div className="h-3.5 skeleton w-1/2" />
            </div>
          </div>
          <div className="w-24 h-10 skeleton" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card p-5 border border-surface-600 bg-surface-800 space-y-2">
              <div className="h-3 skeleton w-1/2" />
              <div className="h-6 skeleton w-2/3" />
            </div>
          ))}
        </div>

        <div className="card p-6 border border-surface-600 bg-surface-800 space-y-6">
          <div className="h-5 skeleton w-1/6" />
          <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-10 gap-3">
            {Array.from({ length: 24 }).map((_, i) => (
              <div key={i} className="h-20 skeleton rounded-[4px]" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!lot) {
    return (
      <div className="text-center p-12">
        <h3 className="text-lg font-bold text-red-400">Lot Not Found</h3>
        <button onClick={() => router.push('/lots')} className="btn-primary mt-4">
          <ChevronLeft className="w-6 h-6" /> Back to Lots
        </button>
      </div>
    );
  }

  const occupiedCount = lot.totalSlots - lot.availableSlots;
  const occupancyPercentage = Math.round((occupiedCount / lot.totalSlots) * 100);

  return (
    <div className="space-y-6 animate-fade-in relative">
      {/* Background ambient glows */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-brand-500/5 rounded-full blur-[80px] pointer-events-none animate-pulse-slow" />
      {/* Top Navigation / Breadcrumbs */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/lots')}
            className="w-10 h-10 rounded-[4px] bg-surface-800 border border-surface-600 flex items-center justify-center hover:bg-surface-700 transition"
          >
            <ChevronLeft className="w-7 h-7 text-slate-350" />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-100 font-headline">{lot.name}</h1>
              <span
                className={`w-2 h-2 rounded-full ${connected ? 'bg-brand-500 animate-pulse' : 'bg-amber-500'}`}
              />
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1 font-sans">
              <MapPin className="w-5.5 h-5.5 text-slate-400" /> {lot.address}
            </p>
          </div>
        </div>

        {/* Sync Controls */}
        <div className="flex gap-2">
          <button className="btn-ghost border border-surface-600 bg-surface-800 text-xs">
            <RefreshCw className="w-5.5 h-5.5 mr-1 text-slate-400" />
            <span>Reset Map Cache</span>
          </button>
        </div>
      </div>

      {/* Lot Status Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        <div className="card flex items-center gap-4 p-4 border border-surface-600">
          <div className="w-12 h-12 rounded-[4px] bg-brand-500/10 flex items-center justify-center text-brand-500">
            <LayoutGrid className="w-7 h-7" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
              Total Spaces
            </p>
            <p className="text-2xl font-bold text-slate-200 font-mono">{lot.totalSlots}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4 p-4 border border-surface-600">
          <div className="w-12 h-12 rounded-[4px] bg-emerald-500/10 flex items-center justify-center text-emerald-500">
            <CheckSquare className="w-7 h-7" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
              Available
            </p>
            <p className="text-2xl font-bold text-brand-500 font-mono">{lot.availableSlots}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4 p-4 border border-surface-600">
          <div className="w-12 h-12 rounded-[4px] bg-red-500/10 flex items-center justify-center text-red-500">
            <Camera className="w-7 h-7" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
              Occupied
            </p>
            <p className="text-2xl font-bold text-red-500 font-mono">{occupiedCount}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4 p-4 border border-surface-600">
          <div className="w-12 h-12 rounded-[4px] bg-amber-500/10 flex items-center justify-center text-amber-500">
            <div className="text-xl font-bold font-mono">%</div>
          </div>
          <div>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
              Occupancy Rate
            </p>
            <p className="text-2xl font-bold text-amber-500 font-mono">{occupancyPercentage}%</p>
          </div>
        </div>
      </div>

      {/* Main Grid + Panel Component */}
      <SlotGrid slots={slots} onManualOverride={handleManualOverride} />
    </div>
  );
}
