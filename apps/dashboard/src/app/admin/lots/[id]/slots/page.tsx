'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '../../../../../lib/api';
import { Slot, Lot } from '@paki/shared-types';
import PolygonCanvas from '../../../../../components/PolygonCanvas';
import { MapPin, ChevronLeft, Edit2, Check } from 'lucide-react';

export default function LotSlotsEditorPage() {
  const params = useParams();
  const router = useRouter();
  const lotId = (params?.id as string) || 'lot-dar-free-market';

  const [lot, setLot] = useState<Lot | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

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

  const handleSaveMapping = (updatedSlots: Slot[]) => {
    setSlots(updatedSlots);
    setSuccessMsg('Slot polygon coordinates saved successfully!');
    setTimeout(() => setSuccessMsg(null), 3000);

    // In production, this issues a patch request to tenant-service / parking-service
    console.log('Saved slots:', updatedSlots);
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
        </div>

        <div className="card h-[500px] w-full skeleton border border-surface-600 bg-surface-800" />
      </div>
    );
  }

  if (!lot) {
    return (
      <div className="text-center p-12">
        <h3 className="text-lg font-bold text-red-400">Lot Not Found</h3>
        <button onClick={() => router.push('/admin/lots')} className="btn-admin">
          <ChevronLeft className="w-5.5 h-5.5" /> Back to Lots
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in font-sans relative">
      {/* Background ambient glows */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none animate-pulse-slow" />
      {/* Top Navigation / Breadcrumbs */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/admin/lots')}
            className="w-10 h-10 rounded-[4px] bg-surface-800 border border-surface-600 flex items-center justify-center hover:bg-surface-700 transition"
          >
            <ChevronLeft className="w-7 h-7 text-slate-350" />
          </button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold text-slate-100">{lot.name}</h1>
              <span className="flex items-center gap-1 bg-indigo-500/10 px-2.5 py-0.5 rounded-[4px] text-[10px] font-bold text-indigo-500 border border-indigo-500/20">
                <Edit2 className="w-3.5 h-3.5 text-indigo-500" />
                <span>COORDINATES EDITOR</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
              <MapPin className="w-5.5 h-5.5 text-slate-400" /> {lot.address}
            </p>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="bg-indigo-500/15 border border-indigo-500/20 text-indigo-500 p-4 rounded-[4px] text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <Check className="w-5 h-5 text-indigo-500" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Polygon Interactive Board */}
      <PolygonCanvas initialSlots={slots} onSave={handleSaveMapping} />
    </div>
  );
}
