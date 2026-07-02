'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Camera, Plus, Trash2, Save, Undo2, Layers } from 'lucide-react';
import { Slot, SlotStatus, GeoPoint } from '@paki/shared-types';

interface Point {
  x: number;
  y: number;
}

interface PolygonCanvasProps {
  initialSlots: Slot[];
  onSave: (slots: Slot[]) => void;
}

export default function PolygonCanvas({ initialSlots, onSave }: PolygonCanvasProps) {
  const [slots, setSlots] = useState<Slot[]>(initialSlots);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [newSlotLabel, setNewSlotLabel] = useState('');
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Redraw canvas on changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw saved slots
    slots.forEach((slot) => {
      const pts = slot.polygon?.points;
      if (!pts || pts.length < 3) return;

      const isSelected = selectedSlotId === slot.id;

      // Draw boundary line
      ctx.beginPath();

      const normalizeX = (lng: number) => {
        if (Math.abs(lng) > 1) {
          return (Math.abs(lng * 100000) % 100) / 100;
        }
        return lng;
      };

      const normalizeY = (lat: number) => {
        if (Math.abs(lat) > 1) {
          return (Math.abs(lat * 100000) % 100) / 100;
        }
        return lat;
      };

      ctx.moveTo(normalizeX(pts[0].lng) * canvas.width, normalizeY(pts[0].lat) * canvas.height);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(normalizeX(pts[i].lng) * canvas.width, normalizeY(pts[i].lat) * canvas.height);
      }
      ctx.closePath();

      // Style polygon fill & border
      ctx.lineWidth = isSelected ? 3 : 2;
      ctx.strokeStyle = isSelected ? '#4f46e5' : '#f59e0b';
      ctx.fillStyle = isSelected ? 'rgba(79, 70, 229, 0.25)' : 'rgba(245, 158, 11, 0.15)';
      ctx.fill();
      ctx.stroke();

      // Label text
      const centroid = getCentroid(pts);
      const centroidX = normalizeX(centroid.lng);
      const centroidY = normalizeY(centroid.lat);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 4;
      ctx.fillText(slot.label.toUpperCase(), centroidX * canvas.width, centroidY * canvas.height);
      ctx.shadowBlur = 0; // Reset shadow
    });

    // Draw active drawing points & lines
    if (currentPoints.length > 0) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#3b82f6';
      ctx.fillStyle = 'rgba(59, 130, 246, 0.4)';

      ctx.beginPath();
      ctx.moveTo(currentPoints[0].x * canvas.width, currentPoints[0].y * canvas.height);
      for (let i = 1; i < currentPoints.length; i++) {
        ctx.lineTo(currentPoints[i].x * canvas.width, currentPoints[i].y * canvas.height);
      }

      if (currentPoints.length > 2) {
        ctx.closePath();
        ctx.fill();
      }
      ctx.stroke();

      // Draw handles
      currentPoints.forEach((pt) => {
        ctx.beginPath();
        ctx.arc(pt.x * canvas.width, pt.y * canvas.height, 5, 0, 2 * Math.PI);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
      });
    }
  }, [slots, currentPoints, selectedSlotId]);

  // Centroid helper for placing labels
  const getCentroid = (points: GeoPoint[]): GeoPoint => {
    let lat = 0,
      lng = 0;
    points.forEach((p) => {
      lat += p.lat;
      lng += p.lng;
    });
    return { lat: lat / points.length, lng: lng / points.length };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    // Relative coordinates [0, 1]
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    // Allow drawing up to 4 points
    if (currentPoints.length < 4) {
      const nextPoints = [...currentPoints, { x, y }];
      setCurrentPoints(nextPoints);

      // Auto pre-fill default label
      if (nextPoints.length === 4 && !newSlotLabel) {
        const idx = slots.length + 1;
        setNewSlotLabel(`A-0${idx}`);
      }
    }
  };

  const handleAddSlot = () => {
    if (currentPoints.length < 3) return;
    const label = newSlotLabel.trim() || `Slot-${slots.length + 1}`;

    const newSlot: Slot = {
      id: `slot-${Date.now()}`,
      lotId: 'lot-dar-free-market',
      status: SlotStatus.AVAILABLE,
      label,
      polygon: {
        points: currentPoints.map((p) => ({ lat: p.y, lng: p.x })),
      },
      zone: 'Ground',
      floor: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setSlots((prev) => [...prev, newSlot]);
    setCurrentPoints([]);
    setNewSlotLabel('');
  };

  const handleDeleteSlot = (id: string) => {
    setSlots((prev) => prev.filter((s) => s.id !== id));
    if (selectedSlotId === id) setSelectedSlotId(null);
  };

  const handleUndo = () => {
    if (currentPoints.length > 0) {
      setCurrentPoints((prev) => prev.slice(0, -1));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
      {/* Drawing Viewport */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex justify-between items-center bg-surface-800 border border-surface-600 px-4 py-2.5 rounded-[8px] text-xs font-semibold">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-slate-200">POLYGON EDIT MODE ACTIVE</span>
          </div>
          <span className="text-slate-555 font-mono">
            Click on image inside slot boundaries to draw coordinates
          </span>
        </div>

        <div
          ref={containerRef}
          className="border border-surface-600 rounded-[8px] overflow-hidden bg-black relative aspect-video"
        >
          {/* CCTV Feed Image */}
          <img
            src="/cctv_feed.png"
            alt="Parking lot CCTV view"
            className="w-full h-full object-cover select-none pointer-events-none opacity-80"
          />

          {/* Interaction Overlay Canvas */}
          <canvas
            ref={canvasRef}
            width={640}
            height={360}
            onClick={handleCanvasClick}
            className="absolute inset-0 w-full h-full cursor-crosshair z-10"
          />

          {/* Floating UI controls */}
          <div className="absolute top-3 right-3 z-20 flex gap-2">
            {currentPoints.length > 0 && (
              <button
                onClick={handleUndo}
                className="w-8 h-8 rounded-[4px] bg-black/80 backdrop-blur border border-surface-600 flex items-center justify-center hover:bg-surface-700 transition"
              >
                <Undo2 className="w-4.5 h-4.5 text-slate-200" />
              </button>
            )}
            <div className="flex items-center gap-1.5 bg-black/80 backdrop-blur px-3 py-1 rounded-[4px] text-[10px] font-mono text-slate-355 border border-surface-600">
              <Camera className="w-4 h-4 text-indigo-500" />
              <span>CAM_01 Live Feed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Polygon Control Board */}
      <div className="lg:col-span-1 space-y-6">
        {/* Slot Addition Form */}
        <div className="card space-y-4 border border-surface-600">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Plus className="w-5.5 h-5.5 text-indigo-500" />
            <span>Map New Slot</span>
          </h3>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Slot Label / Number
              </label>
              <input
                type="text"
                value={newSlotLabel}
                onChange={(e) => setNewSlotLabel(e.target.value)}
                placeholder="e.g. A-05"
                disabled={currentPoints.length < 3}
                className="w-full px-3 py-2 rounded-[4px] bg-surface-700 border border-surface-500 text-slate-100 placeholder-slate-555 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-150"
              />
            </div>

            <div className="text-[11px] text-slate-555 leading-relaxed font-mono">
              <p>Drawing state: {currentPoints.length} / 4 coordinates placed.</p>
              {currentPoints.length < 3 ? (
                <p className="text-amber-500 mt-1">
                  Please click at least 3 points on the viewport image.
                </p>
              ) : (
                <p className="text-indigo-500 mt-1">
                  Polygon closed! Give it a label and add slot.
                </p>
              )}
            </div>

            <button
              onClick={handleAddSlot}
              disabled={currentPoints.length < 3 || !newSlotLabel}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[4px] bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-xs transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 disabled:opacity-50 mt-2"
            >
              <span>Add to Slot Map</span>
            </button>
          </div>
        </div>

        {/* Existing Mapping Grid & Save */}
        <div className="card space-y-4 border border-surface-600">
          <div className="flex justify-between items-center border-b border-surface-600 pb-3">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Layers className="w-5.5 h-5.5 text-indigo-500" />
              <span>Space Inventory</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-550 font-bold">
              {slots.length} Slots
            </span>
          </div>

          <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1.5">
            {slots.map((slot) => (
              <div
                key={slot.id}
                onClick={() => setSelectedSlotId(slot.id === selectedSlotId ? null : slot.id)}
                className={`flex items-center justify-between p-2 rounded-[4px] border transition cursor-pointer ${
                  selectedSlotId === slot.id
                    ? 'border-indigo-500/50 bg-indigo-500/10'
                    : 'border-surface-600 bg-surface-700/20 hover:bg-surface-700/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-[4px] bg-surface-600 flex items-center justify-center font-mono font-bold text-slate-200 text-xs">
                    {slot.label.toUpperCase()}
                  </div>
                  <span className="text-xs font-mono text-slate-550">
                    ( {slot.polygon?.points?.length || 0} pts )
                  </span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteSlot(slot.id);
                  }}
                  className="w-7 h-7 rounded hover:bg-red-500/10 text-slate-555 hover:text-red-500 flex items-center justify-center transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={() => onSave(slots)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[4px] bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-xs transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 mt-2"
          >
            <Save className="w-5.5 h-5.5" />
            <span>Save Mapping Configuration</span>
          </button>
        </div>
      </div>
    </div>
  );
}
