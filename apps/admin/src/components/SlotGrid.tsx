'use client';

import React, { useState } from 'react';
import { Slot, SlotStatus } from '@paki/shared-types';
import { Camera, RefreshCw, AlertTriangle, CheckCircle, Ban, Hourglass, X } from 'lucide-react';

interface SlotGridProps {
  slots: Slot[];
  onManualOverride: (slotId: string, newStatus: SlotStatus) => void;
}

export default function SlotGrid({ slots, onManualOverride }: SlotGridProps) {
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);

  // Group slots by Zone
  const zones = slots.reduce(
    (acc, slot) => {
      const zoneName = slot.zone || 'General';
      if (!acc[zoneName]) acc[zoneName] = [];
      acc[zoneName].push(slot);
      return acc;
    },
    {} as Record<string, Slot[]>,
  );

  const getStatusClass = (status: SlotStatus) => {
    switch (status) {
      case SlotStatus.AVAILABLE:
        return 'border-brand-500/20 bg-brand-500/5 hover:bg-brand-500/10 hover:border-brand-500/40 text-brand-400 shadow-[0_0_15px_-3px_rgba(34,165,113,0.1)]';
      case SlotStatus.OCCUPIED:
        return 'border-red-500/20 bg-red-500/5 hover:bg-red-500/10 hover:border-red-500/40 text-red-450 shadow-[0_0_15px_-3px_rgba(239,68,68,0.1)]';
      case SlotStatus.RESERVED:
        return 'border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 hover:border-amber-500/40 text-amber-400 shadow-[0_0_15px_-3px_rgba(245,158,11,0.1)]';
      case SlotStatus.OUT_OF_SERVICE:
        return 'border-slate-700/50 bg-slate-800/40 hover:bg-slate-800/60 text-slate-500 border-dashed';
    }
  };

  const getDotClass = (status: SlotStatus) => {
    switch (status) {
      case SlotStatus.AVAILABLE:
        return 'dot-green';
      case SlotStatus.OCCUPIED:
        return 'dot-red';
      case SlotStatus.RESERVED:
        return 'dot-amber';
      case SlotStatus.OUT_OF_SERVICE:
        return 'dot-gray';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
      {/* Grid Display */}
      <div className="lg:col-span-2 space-y-6 lg:space-y-8">
        {Object.entries(zones).map(([zoneName, zoneSlots]) => (
          <div key={zoneName} className="card relative overflow-hidden">
            {/* Background Glow Deco */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-center justify-between border-b border-surface-600/40 pb-4 mb-5">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-brand-500" />
                <span>{zoneName} Zone</span>
              </h3>
              <span className="text-[11px] font-mono text-slate-500 font-semibold px-2 py-0.5 rounded bg-surface-900/60 border border-surface-600/40">
                {zoneSlots.filter((s) => s.status === SlotStatus.AVAILABLE).length} /{' '}
                {zoneSlots.length} Available
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {zoneSlots.map((slot) => (
                <button
                  key={slot.id}
                  onClick={() => setSelectedSlot(slot)}
                  className={`border rounded-xl p-4 flex flex-col items-center justify-center gap-2 transition-all duration-150 relative cursor-pointer active:scale-95 ${getStatusClass(
                    slot.status,
                  )} ${selectedSlot?.id === slot.id ? 'ring-2 ring-brand-500 border-transparent scale-[1.02] bg-brand-500/10' : ''}`}
                >
                  <span className="text-xl font-bold font-mono tracking-widest">{slot.label}</span>
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold">
                    <span className={getDotClass(slot.status)} />
                    <span className="capitalize">
                      {slot.status.toLowerCase().replace('_', ' ')}
                    </span>
                  </div>
                  {slot.cameraId && (
                    <Camera className="w-6 h-6 text-slate-400 absolute top-2 right-2 opacity-60" />
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Selected Slot Side Inspector */}
      <div className="lg:col-span-1">
        {selectedSlot ? (
          <div className="card h-fit sticky top-24 space-y-6 animate-fade-in border-brand-500/20 shadow-2xl">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-surface-600/50 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <span>Slot {selectedSlot.label}</span>
                </h3>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">ID: {selectedSlot.id}</p>
              </div>
              <button
                onClick={() => setSelectedSlot(null)}
                className="w-7 h-7 rounded-md hover:bg-surface-700 flex items-center justify-center text-slate-550 hover:text-slate-350 transition duration-150"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Live Camera Stream Block */}
            {selectedSlot.cameraId ? (
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  CCTV Slot Feed
                </p>
                <div className="border border-surface-600 rounded-xl overflow-hidden bg-black relative aspect-video shadow-lg">
                  <img
                    src="/cctv_feed.png"
                    alt="CCTV stream slot occupancy verification"
                    className="w-full h-full object-cover opacity-85"
                  />
                  {/* Floating HUD Elements */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-full text-[9px] font-mono font-semibold text-red-500 border border-red-500/30">
                    <span className="w-2 h-2 rounded-full bg-red-650 animate-pulse" />
                    <span>CAMERA FEED</span>
                  </div>
                  <div className="absolute bottom-2.5 right-2.5 text-[9px] font-mono text-slate-200 bg-black/80 backdrop-blur-md px-2 py-1 rounded border border-surface-600">
                    99.4% STREAM QUALITY
                  </div>
                </div>
              </div>
            ) : (
              <div className="border border-surface-600 border-dashed p-6 rounded-xl text-center bg-surface-900/10">
                <Camera className="w-12 h-12 text-slate-650 mx-auto mb-2" />
                <p className="text-xs text-slate-400">No stream feed configured</p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Link an RTSP camera node in settings.
                </p>
              </div>
            )}

            {/* Meta Attributes list */}
            <div className="space-y-3 p-3.5 rounded-xl bg-surface-900/40 border border-surface-600/50 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-semibold uppercase tracking-wider text-[9px]">
                  Location Zone
                </span>
                <span className="font-bold text-slate-350 font-mono">
                  {selectedSlot.zone || 'General'}
                </span>
              </div>
              <div className="flex justify-between items-center border-t border-surface-600/40 pt-2.5">
                <span className="text-slate-500 font-semibold uppercase tracking-wider text-[9px]">
                  Floor Level
                </span>
                <span className="font-bold text-slate-350 font-mono">
                  Level {selectedSlot.floor ?? 1}
                </span>
              </div>
              <div className="flex justify-between items-center border-t border-surface-600/40 pt-2.5">
                <span className="text-slate-500 font-semibold uppercase tracking-wider text-[9px]">
                  Sensor Stream
                </span>
                <span className="font-mono text-brand-500 font-bold">
                  {selectedSlot.cameraId ? 'ONLINE' : 'INACTIVE'}
                </span>
              </div>
            </div>

            {/* Manual Actions Panel */}
            <div className="space-y-3 pt-2">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Manual Occupancy Override
              </h4>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    onManualOverride(selectedSlot.id, SlotStatus.AVAILABLE);
                    setSelectedSlot({ ...selectedSlot, status: SlotStatus.AVAILABLE });
                  }}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-surface-700 hover:bg-brand-500/10 hover:text-brand-500 text-xs font-semibold border border-surface-600 hover:border-brand-500/30 transition-all duration-150 cursor-pointer active:scale-95 text-slate-300"
                >
                  <CheckCircle className="w-6 h-6 text-slate-400 hover:text-brand-500 transition-colors" />
                  <span>Available</span>
                </button>
                <button
                  onClick={() => {
                    onManualOverride(selectedSlot.id, SlotStatus.OCCUPIED);
                    setSelectedSlot({ ...selectedSlot, status: SlotStatus.OCCUPIED });
                  }}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-surface-700 hover:bg-red-500/10 hover:text-red-500 text-xs font-semibold border border-surface-600 hover:border-red-500/30 transition-all duration-150 cursor-pointer active:scale-95 text-slate-300"
                >
                  <Ban className="w-6 h-6 text-slate-400 hover:text-red-500 transition-colors" />
                  <span>Occupied</span>
                </button>
                <button
                  onClick={() => {
                    onManualOverride(selectedSlot.id, SlotStatus.RESERVED);
                    setSelectedSlot({ ...selectedSlot, status: SlotStatus.RESERVED });
                  }}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-surface-700 hover:bg-amber-500/10 hover:text-amber-500 text-xs font-semibold border border-surface-600 hover:border-amber-500/30 transition-all duration-150 cursor-pointer active:scale-95 text-slate-300"
                >
                  <Hourglass className="w-6 h-6 text-slate-400 hover:text-amber-500 transition-colors" />
                  <span>Reserved</span>
                </button>
                <button
                  onClick={() => {
                    onManualOverride(selectedSlot.id, SlotStatus.OUT_OF_SERVICE);
                    setSelectedSlot({ ...selectedSlot, status: SlotStatus.OUT_OF_SERVICE });
                  }}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-surface-700 hover:bg-slate-650 hover:text-slate-100 text-xs font-semibold border border-surface-600 hover:border-slate-500/40 transition-all duration-150 cursor-pointer active:scale-95 text-slate-300"
                >
                  <AlertTriangle className="w-6 h-6 text-slate-400 hover:text-slate-200 transition-colors" />
                  <span>Block Out</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="card text-center p-8 text-slate-500 border-dashed border-2 border-surface-600/80 sticky top-24 h-64 flex flex-col items-center justify-center">
            <RefreshCw className="w-12 h-12 mx-auto mb-3 animate-spin-slow text-slate-600" />
            <h4 className="text-sm font-semibold text-slate-400">Select a Parking Slot</h4>
            <p className="text-[11px] text-slate-500 mt-2 max-w-[200px] mx-auto leading-relaxed">
              Click any slot block in the grid map to display camera feed projections and manual
              override options.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
