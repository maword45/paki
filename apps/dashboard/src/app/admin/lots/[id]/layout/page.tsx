'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Square,
  Car,
  ZapIcon,
  Crown,
  Accessibility,
  Minimize2,
  DoorOpen,
  DoorClosed,
  PersonStanding,
  ArrowRight,
  Minus,
  CreditCard,
  Plus,
  Trash2,
  Copy,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Grid3X3,
  Box,
  Save,
  Upload,
  Download,
  Play,
  Layers,
  ChevronLeft,
  FlameKindling,
  Settings2,
  X,
  Check,
  Sliders,
  BarChart2,
  RefreshCw,
  Move,
  MousePointer,
  Wand2,
  AlertCircle,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
const CELL = 52; // px per grid cell
const COLS = 28;
const ROWS = 18;

type SlotType = 'standard' | 'compact' | 'suv' | 'disabled' | 'vip' | 'ev';
type StructureType = 'entry' | 'exit' | 'walkway' | 'arrow' | 'speedbump' | 'kiosk' | 'road';
type ItemType = SlotType | StructureType;

interface PlacedItem {
  id: string;
  col: number;
  row: number;
  w: number; // width in cells
  h: number; // height in cells
  type: ItemType;
  label: string;
  rotation: 0 | 90 | 180 | 270;
  zoneId?: string;
  sensorId?: string;
  cameraId?: string;
  hourlyRate?: number;
  status: 'available' | 'occupied' | 'reserved' | 'blocked';
  occupancyPct?: number; // 0–100 for heatmap
}

interface Zone {
  id: string;
  name: string;
  color: string;
  col: number;
  row: number;
  w: number;
  h: number;
}

// ─── Tool Definitions ─────────────────────────────────────────────────────────
const SLOT_TOOLS: {
  type: SlotType;
  label: string;
  color: string;
  bg: string;
  border: string;
  w: number;
  h: number;
  icon: React.ReactNode;
}[] = [
  {
    type: 'standard',
    label: 'Standard',
    color: '#22c55e',
    bg: 'bg-green-500/20',
    border: 'border-green-500/40',
    w: 2,
    h: 1,
    icon: <Car className="w-4 h-4" />,
  },
  {
    type: 'compact',
    label: 'Compact',
    color: '#06b6d4',
    bg: 'bg-cyan-500/20',
    border: 'border-cyan-500/40',
    w: 1,
    h: 1,
    icon: <Minimize2 className="w-4 h-4" />,
  },
  {
    type: 'suv',
    label: 'Large/SUV',
    color: '#3b82f6',
    bg: 'bg-blue-500/20',
    border: 'border-blue-500/40',
    w: 2,
    h: 1,
    icon: <Square className="w-4 h-4" />,
  },
  {
    type: 'disabled',
    label: 'Disabled ♿',
    color: '#60a5fa',
    bg: 'bg-blue-400/20',
    border: 'border-blue-400/40',
    w: 2,
    h: 1,
    icon: <Accessibility className="w-4 h-4" />,
  },
  {
    type: 'vip',
    label: 'VIP 👑',
    color: '#a855f7',
    bg: 'bg-purple-500/20',
    border: 'border-purple-500/40',
    w: 2,
    h: 1,
    icon: <Crown className="w-4 h-4" />,
  },
  {
    type: 'ev',
    label: 'EV ⚡',
    color: '#eab308',
    bg: 'bg-yellow-500/20',
    border: 'border-yellow-500/40',
    w: 2,
    h: 1,
    icon: <ZapIcon className="w-4 h-4" />,
  },
];

const STRUCT_TOOLS: {
  type: StructureType;
  label: string;
  color: string;
  bg: string;
  border: string;
  w: number;
  h: number;
  icon: React.ReactNode;
}[] = [
  {
    type: 'entry',
    label: 'Entry Gate',
    color: '#16a34a',
    bg: 'bg-green-600/20',
    border: 'border-green-600/40',
    w: 3,
    h: 1,
    icon: <DoorOpen className="w-4 h-4" />,
  },
  {
    type: 'exit',
    label: 'Exit Gate',
    color: '#dc2626',
    bg: 'bg-red-500/20',
    border: 'border-red-500/40',
    w: 3,
    h: 1,
    icon: <DoorClosed className="w-4 h-4" />,
  },
  {
    type: 'walkway',
    label: 'Walkway',
    color: '#94a3b8',
    bg: 'bg-slate-400/20',
    border: 'border-slate-400/40',
    w: 1,
    h: 3,
    icon: <PersonStanding className="w-4 h-4" />,
  },
  {
    type: 'road',
    label: 'Road Aisle',
    color: '#475569',
    bg: 'bg-slate-600/20',
    border: 'border-slate-600/40',
    w: 4,
    h: 1,
    icon: <Minus className="w-4 h-4" />,
  },
  {
    type: 'arrow',
    label: 'Direction →',
    color: '#e2e8f0',
    bg: 'bg-slate-200/10',
    border: 'border-slate-200/20',
    w: 1,
    h: 1,
    icon: <ArrowRight className="w-4 h-4" />,
  },
  {
    type: 'speedbump',
    label: 'Speed Bump',
    color: '#f59e0b',
    bg: 'bg-amber-500/20',
    border: 'border-amber-500/40',
    w: 3,
    h: 1,
    icon: <FlameKindling className="w-4 h-4" />,
  },
  {
    type: 'kiosk',
    label: 'Pay Kiosk',
    color: '#f97316',
    bg: 'bg-orange-500/20',
    border: 'border-orange-500/40',
    w: 1,
    h: 1,
    icon: <CreditCard className="w-4 h-4" />,
  },
];

const ALL_TOOLS = [...SLOT_TOOLS, ...STRUCT_TOOLS];

// ─── Color helpers ────────────────────────────────────────────────────────────
function getItemColor(item: PlacedItem, viewMode: string): string {
  if (viewMode === 'heatmap') {
    const pct = item.occupancyPct ?? 50;
    if (pct < 30) return '#22c55e';
    if (pct < 70) return '#f59e0b';
    return '#ef4444';
  }
  const t = ALL_TOOLS.find((t) => t.type === item.type);
  return t?.color ?? '#64748b';
}

function getStatusOverlay(status: PlacedItem['status']): string {
  switch (status) {
    case 'occupied':
      return 'rgba(239,68,68,0.35)';
    case 'reserved':
      return 'rgba(234,179,8,0.35)';
    case 'blocked':
      return 'rgba(100,116,139,0.5)';
    default:
      return 'transparent';
  }
}

// ─── Auto-generate modal ──────────────────────────────────────────────────────
function AutoGenModal({
  onClose,
  onGenerate,
}: {
  onClose: () => void;
  onGenerate: (items: PlacedItem[]) => void;
}) {
  const [len, setLen] = useState('60');
  const [wid, setWid] = useState('30');
  const [angle, setAngle] = useState('90');
  const [aisle, setAisle] = useState('6');

  const generate = () => {
    const items: PlacedItem[] = [];
    let idCounter = 1;
    const slotW = angle === '90' ? 2 : 2;
    const slotH = 1;
    const aisleH = 1;
    const totalRows = ROWS - 2;
    const totalCols = COLS - 2;
    let row = 1;
    let zoneIdx = 0;
    const zones = ['A', 'B', 'C', 'D', 'E'];

    // Entry gate at top left
    items.push({
      id: `entry-1`,
      col: 1,
      row: 0,
      w: 3,
      h: 1,
      type: 'entry',
      label: 'Entry',
      rotation: 0,
      status: 'available',
    });
    // Exit gate at top right
    items.push({
      id: `exit-1`,
      col: COLS - 4,
      row: 0,
      w: 3,
      h: 1,
      type: 'exit',
      label: 'Exit',
      rotation: 0,
      status: 'available',
    });

    while (row + slotH * 2 + aisleH <= totalRows + 1) {
      const prefix = zones[zoneIdx % zones.length];
      let slotNum = 1;
      // Top row of slots (facing down)
      for (let col = 1; col + slotW <= totalCols + 1; col += slotW) {
        items.push({
          id: `slot-${idCounter++}`,
          col,
          row,
          w: slotW,
          h: slotH,
          type: 'standard',
          label: `${prefix}-${String(slotNum++).padStart(2, '0')}`,
          rotation: 0,
          status: 'available',
          occupancyPct: Math.floor(Math.random() * 100),
        });
      }
      row += slotH;

      // Aisle
      items.push({
        id: `road-${idCounter++}`,
        col: 1,
        row,
        w: totalCols,
        h: aisleH,
        type: 'road',
        label: '',
        rotation: 0,
        status: 'available',
      });
      row += aisleH;

      // Bottom row of slots (facing up)
      for (let col = 1; col + slotW <= totalCols + 1; col += slotW) {
        items.push({
          id: `slot-${idCounter++}`,
          col,
          row,
          w: slotW,
          h: slotH,
          type: 'standard',
          label: `${prefix}-${String(slotNum++).padStart(2, '0')}`,
          rotation: 180,
          status: 'available',
          occupancyPct: Math.floor(Math.random() * 100),
        });
      }
      row += slotH + 1;
      zoneIdx++;
    }

    // Payment kiosk
    items.push({
      id: `kiosk-1`,
      col: Math.floor(COLS / 2),
      row: ROWS - 2,
      w: 1,
      h: 1,
      type: 'kiosk',
      label: 'Pay',
      rotation: 0,
      status: 'available',
    });

    onGenerate(items);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm mx-4 rounded-[12px] bg-[#1a2236] border border-slate-700 p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-100">Auto-Generate Layout</h3>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded flex items-center justify-center hover:bg-slate-700 text-slate-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs text-slate-500">
          Fills the grid with a standard parking layout based on your lot parameters.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Length (m)', val: len, set: setLen },
            { label: 'Width (m)', val: wid, set: setWid },
            { label: 'Aisle (m)', val: aisle, set: setAisle },
          ].map(({ label, val, set }) => (
            <div key={label} className="space-y-1">
              <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                {label}
              </label>
              <input
                className="w-full bg-slate-800 border border-slate-700 rounded-[4px] px-3 py-2 text-sm text-slate-200 font-mono"
                type="number"
                value={val}
                onChange={(e) => set(e.target.value)}
              />
            </div>
          ))}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
              Slot Angle
            </label>
            <select
              className="w-full bg-slate-800 border border-slate-700 rounded-[4px] px-3 py-2 text-sm text-slate-200"
              value={angle}
              onChange={(e) => setAngle(e.target.value)}
            >
              <option value="90">90° (Perpendicular)</option>
              <option value="60">60° Angled</option>
              <option value="45">45° Angled</option>
            </select>
          </div>
        </div>
        <div className="p-3 rounded-[6px] bg-indigo-500/10 border border-indigo-500/20 flex gap-2">
          <AlertCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <p className="text-xs text-indigo-300">
            This will replace any existing items on the canvas.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-[6px] border border-slate-700 text-slate-400 text-sm hover:bg-slate-800 transition"
          >
            Cancel
          </button>
          <button
            onClick={generate}
            className="flex-1 px-4 py-2 rounded-[6px] bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Wand2 className="w-4 h-4" /> Generate
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Layout Builder ──────────────────────────────────────────────────────
export default function LotLayoutBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const lotId = (params?.id as string) || 'lot-dar-free-market';
  const lotName =
    lotId === 'lot-mlimani-city'
      ? 'Mlimani City Mall North Lot'
      : lotId === 'lot-kariakoo-market'
        ? 'Kariakoo Market Smart Parking'
        : 'Dar Free Market Parking';

  // Canvas state
  const [items, setItems] = useState<PlacedItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<ItemType | null>('standard');
  const [ghostCell, setGhostCell] = useState<{ col: number; row: number } | null>(null);
  const [zoom, setZoom] = useState(0.85);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0, panX: 0, panY: 0 });
  const [is3D, setIs3D] = useState(false);
  const [floor, setFloor] = useState(1);
  const [viewMode, setViewMode] = useState<'normal' | 'heatmap'>('normal');
  const [showAutoGen, setShowAutoGen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [simRunning, setSimRunning] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  const selectedItem = items.find((i) => i.id === selectedId) ?? null;

  // ─── Sim tick ─────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!simRunning) return;
    const interval = setInterval(() => {
      setItems((prev) =>
        prev.map((item) => {
          if (!['standard', 'compact', 'suv', 'disabled', 'vip', 'ev'].includes(item.type))
            return item;
          const r = Math.random();
          if (r < 0.05 && item.status === 'available') return { ...item, status: 'occupied' };
          if (r < 0.05 && item.status === 'occupied') return { ...item, status: 'available' };
          return item;
        }),
      );
    }, 1200);
    return () => clearInterval(interval);
  }, [simRunning]);

  // ─── Get tool def for activeTool ──────────────────────────────────────────
  const activeToolDef = ALL_TOOLS.find((t) => t.type === activeTool);

  // ─── Place item on grid click ─────────────────────────────────────────────
  const handleCellClick = useCallback(
    (col: number, row: number) => {
      if (!activeTool || !activeToolDef) return;
      // Check if clicking on an existing item
      const hit = items.find(
        (i) => col >= i.col && col < i.col + i.w && row >= i.row && row < i.row + i.h,
      );
      if (hit) {
        setSelectedId(hit.id);
        return;
      }
      // Place new item
      const id = `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const isSlot = SLOT_TOOLS.some((t) => t.type === activeTool);
      const slotCount = items.filter((i) => SLOT_TOOLS.some((t) => t.type === i.type)).length;
      const label = isSlot
        ? `${String.fromCharCode(65 + Math.floor(slotCount / 10))}-${String((slotCount % 10) + 1).padStart(2, '0')}`
        : activeToolDef.label;
      const newItem: PlacedItem = {
        id,
        col,
        row,
        w: activeToolDef.w,
        h: activeToolDef.h,
        type: activeTool,
        label,
        rotation: 0,
        status: 'available',
        hourlyRate: 2000,
        occupancyPct: Math.floor(Math.random() * 100),
      };
      setItems((prev) => [...prev, newItem]);
      setSelectedId(id);
    },
    [activeTool, activeToolDef, items],
  );

  // ─── Delete selected ──────────────────────────────────────────────────────
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        setItems((prev) => prev.filter((i) => i.id !== selectedId));
        setSelectedId(null);
      }
      if (e.key === 'Escape') {
        setSelectedId(null);
        setActiveTool(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedId]);

  // ─── Pan handlers ─────────────────────────────────────────────────────────
  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || e.altKey) {
      setIsPanning(true);
      setPanStart({ x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y });
      e.preventDefault();
    }
  };
  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPan({
        x: panStart.panX + e.clientX - panStart.x,
        y: panStart.panY + e.clientY - panStart.y,
      });
    }
  };
  const handleCanvasMouseUp = () => setIsPanning(false);

  // ─── Zoom ─────────────────────────────────────────────────────────────────
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setZoom((z) => Math.max(0.4, Math.min(2, z - e.deltaY * 0.001)));
  };

  // ─── Update item field ────────────────────────────────────────────────────
  const updateItem = (id: string, updates: Partial<PlacedItem>) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...updates } : i)));
    if (selectedId === id) setSelectedId(id);
  };

  // ─── Duplicate ────────────────────────────────────────────────────────────
  const duplicateItem = (item: PlacedItem) => {
    const newItem = {
      ...item,
      id: `item-${Date.now()}`,
      col: Math.min(item.col + item.w, COLS - item.w),
      label: item.label + "'",
    };
    setItems((prev) => [...prev, newItem]);
    setSelectedId(newItem.id);
  };

  // ─── Save ─────────────────────────────────────────────────────────────────
  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  // ─── Export ───────────────────────────────────────────────────────────────
  const handleExport = () => {
    const data = JSON.stringify({ lotId, floor, items }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lotId}-floor${floor}-layout.json`;
    a.click();
  };

  // ─── Stats ────────────────────────────────────────────────────────────────
  const slotItems = items.filter((i) => SLOT_TOOLS.some((t) => t.type === i.type));
  const occupied = slotItems.filter((i) => i.status === 'occupied').length;
  const reserved = slotItems.filter((i) => i.status === 'reserved').length;
  const estRevenue = slotItems.length * 2000 * 0.65 * 12 * 30;

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div
      className="fixed inset-0 flex flex-col bg-[#0d111c] z-50 overflow-hidden"
      style={{ fontFamily: 'Inter, sans-serif' }}
    >
      {/* ── TOP BAR ───────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 h-12 border-b border-slate-800 bg-[#111827] shrink-0">
        <button
          onClick={() => router.push('/admin/lots')}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-300 text-xs transition mr-1"
        >
          <ChevronLeft className="w-4 h-4" /> Lots
        </button>
        <div className="w-px h-5 bg-slate-800" />
        <span className="text-sm font-bold text-slate-200 font-mono">{lotName}</span>
        <div className="flex items-center gap-1 ml-1">
          {[1, 2, 3].map((f) => (
            <button
              key={f}
              onClick={() => setFloor(f)}
              className={`px-2 py-0.5 text-[11px] rounded-[3px] font-semibold transition ${floor === f ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              L{f}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          {/* Stats pills */}
          <span className="text-[11px] font-mono text-slate-500 px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
            {slotItems.length} slots
          </span>
          <span className="text-[11px] font-mono text-green-400 px-2 py-0.5 rounded bg-green-500/10 border border-green-500/20">
            {slotItems.length - occupied - reserved} free
          </span>

          {/* View toggles */}
          <div className="flex items-center bg-slate-800 rounded-[6px] border border-slate-700 p-0.5 gap-0.5">
            <button
              onClick={() => setViewMode('normal')}
              className={`px-2 py-1 rounded-[4px] text-xs font-semibold transition ${viewMode === 'normal' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('heatmap')}
              className={`px-2 py-1 rounded-[4px] text-xs font-semibold transition ${viewMode === 'heatmap' ? 'bg-red-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 2D / 3D toggle */}
          <button
            onClick={() => setIs3D((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border text-xs font-semibold transition ${is3D ? 'bg-purple-600/20 border-purple-500/40 text-purple-300' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'}`}
          >
            <Box className="w-3.5 h-3.5" />
            {is3D ? '3D' : '2D'}
          </button>

          {/* Sim */}
          <button
            onClick={() => setSimRunning((v) => !v)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] border text-xs font-semibold transition ${simRunning ? 'bg-green-600/20 border-green-500/40 text-green-300' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'}`}
          >
            {simRunning ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5" />
            )}
            {simRunning ? 'Live' : 'Simulate'}
          </button>

          <div className="w-px h-5 bg-slate-800" />

          {/* Auto-gen */}
          <button
            onClick={() => setShowAutoGen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200 text-xs font-semibold transition"
          >
            <Wand2 className="w-3.5 h-3.5" /> Auto-Fill
          </button>

          {/* Export */}
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200 text-xs font-semibold transition"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          {/* Save */}
          <button
            onClick={handleSave}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-[6px] text-xs font-bold transition ${saved ? 'bg-green-600 text-white' : 'bg-indigo-600 hover:bg-indigo-500 text-white'}`}
          >
            {saved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {saved ? 'Saved!' : 'Save'}
          </button>
        </div>
      </div>

      {/* ── MAIN CONTENT ──────────────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">
        {/* ── LEFT PANEL ─────────────────────────────────────────────────── */}
        <div className="w-52 bg-[#111827] border-r border-slate-800 flex flex-col overflow-y-auto shrink-0">
          {/* Pointer tool */}
          <div className="p-3 border-b border-slate-800">
            <button
              onClick={() => setActiveTool(null)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-[6px] text-xs font-semibold transition ${!activeTool ? 'bg-slate-700 text-slate-100' : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'}`}
            >
              <MousePointer className="w-4 h-4" /> Select / Move
            </button>
          </div>

          {/* Parking Slots */}
          <div className="p-3 space-y-1">
            <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest mb-2">
              Parking Slots
            </p>
            {SLOT_TOOLS.map((tool) => (
              <button
                key={tool.type}
                onClick={() => setActiveTool(tool.type)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] border text-xs font-semibold transition-all ${activeTool === tool.type ? `${tool.bg} ${tool.border} text-slate-100` : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-800 hover:text-slate-300'}`}
                style={activeTool === tool.type ? { boxShadow: `0 0 0 1px ${tool.color}40` } : {}}
              >
                <span style={{ color: tool.color }}>{tool.icon}</span>
                {tool.label}
              </button>
            ))}
          </div>

          <div className="border-t border-slate-800" />

          {/* Structures */}
          <div className="p-3 space-y-1">
            <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest mb-2">
              Structures
            </p>
            {STRUCT_TOOLS.map((tool) => (
              <button
                key={tool.type}
                onClick={() => setActiveTool(tool.type)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] border text-xs font-semibold transition-all ${activeTool === tool.type ? `${tool.bg} ${tool.border} text-slate-100` : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-800 hover:text-slate-300'}`}
                style={activeTool === tool.type ? { boxShadow: `0 0 0 1px ${tool.color}40` } : {}}
              >
                <span style={{ color: tool.color }}>{tool.icon}</span>
                {tool.label}
              </button>
            ))}
          </div>

          {/* Zoom controls */}
          <div className="mt-auto p-3 border-t border-slate-800">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setZoom((z) => Math.max(0.4, z - 0.1))}
                className="w-8 h-8 rounded-[4px] bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-slate-200 transition"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="flex-1 text-center text-xs font-mono text-slate-500">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom((z) => Math.min(2, z + 0.1))}
                className="w-8 h-8 rounded-[4px] bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-slate-200 transition"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={() => {
                setZoom(0.85);
                setPan({ x: 0, y: 0 });
              }}
              className="w-full mt-2 text-[10px] text-slate-600 hover:text-slate-400 transition text-center"
            >
              Reset view
            </button>
          </div>
        </div>

        {/* ── CENTER CANVAS ───────────────────────────────────────────────── */}
        <div
          className="flex-1 overflow-hidden relative bg-[#0d111c]"
          style={{ cursor: isPanning ? 'grabbing' : activeTool ? 'crosshair' : 'default' }}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onWheel={handleWheel}
        >
          {/* Canvas inner */}
          <div
            ref={canvasRef}
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) ${is3D ? 'rotateX(52deg) rotateZ(-42deg)' : ''}`,
              transformOrigin: '50% 50%',
              transformStyle: 'preserve-3d',
              transition: isPanning ? 'none' : 'transform 0.15s ease',
              width: CELL * COLS,
              height: CELL * ROWS,
              position: 'absolute',
              top: '50%',
              left: '50%',
              marginTop: -(CELL * ROWS) / 2,
              marginLeft: -(CELL * COLS) / 2,
            }}
          >
            {/* Grid background */}
            <svg
              width={CELL * COLS}
              height={CELL * ROWS}
              className="absolute inset-0"
              style={{ pointerEvents: 'none' }}
            >
              <defs>
                <pattern id="grid" width={CELL} height={CELL} patternUnits="userSpaceOnUse">
                  <path
                    d={`M ${CELL} 0 L 0 0 0 ${CELL}`}
                    fill="none"
                    stroke="#1e2d45"
                    strokeWidth="0.5"
                  />
                </pattern>
                <pattern
                  id="grid-major"
                  width={CELL * 5}
                  height={CELL * 5}
                  patternUnits="userSpaceOnUse"
                >
                  <rect width={CELL * 5} height={CELL * 5} fill="url(#grid)" />
                  <path
                    d={`M ${CELL * 5} 0 L 0 0 0 ${CELL * 5}`}
                    fill="none"
                    stroke="#243048"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="#111827" />
              <rect width="100%" height="100%" fill="url(#grid-major)" />
            </svg>

            {/* Clickable grid cells */}
            {Array.from({ length: ROWS }).map((_, row) =>
              Array.from({ length: COLS }).map((_, col) => (
                <div
                  key={`${col}-${row}`}
                  style={{
                    position: 'absolute',
                    left: col * CELL,
                    top: row * CELL,
                    width: CELL,
                    height: CELL,
                    zIndex: 1,
                  }}
                  onMouseEnter={() => setGhostCell({ col, row })}
                  onMouseLeave={() => setGhostCell(null)}
                  onClick={() => handleCellClick(col, row)}
                />
              )),
            )}

            {/* Ghost preview */}
            {ghostCell && activeToolDef && activeTool && (
              <div
                style={{
                  position: 'absolute',
                  left: ghostCell.col * CELL,
                  top: ghostCell.row * CELL,
                  width: activeToolDef.w * CELL,
                  height: activeToolDef.h * CELL,
                  backgroundColor: activeToolDef.color + '33',
                  border: `2px dashed ${activeToolDef.color}88`,
                  borderRadius: 4,
                  zIndex: 5,
                  pointerEvents: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span
                  style={{
                    color: activeToolDef.color,
                    opacity: 0.7,
                    fontSize: 10,
                    fontWeight: 700,
                  }}
                >
                  {activeToolDef.label}
                </span>
              </div>
            )}

            {/* Placed items */}
            {items.map((item) => {
              const toolDef = ALL_TOOLS.find((t) => t.type === item.type);
              const baseColor = getItemColor(item, viewMode);
              const isSelected = selectedId === item.id;
              const isStructure = STRUCT_TOOLS.some((t) => t.type === item.type);
              const isRoad = item.type === 'road';
              const isWalkway = item.type === 'walkway';

              return (
                <div
                  key={item.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(item.id);
                    setActiveTool(null);
                  }}
                  style={{
                    position: 'absolute',
                    left: item.col * CELL + 2,
                    top: item.row * CELL + 2,
                    width: item.w * CELL - 4,
                    height: item.h * CELL - 4,
                    backgroundColor: isRoad
                      ? '#1e293b'
                      : isWalkway
                        ? 'transparent'
                        : baseColor + '28',
                    border: isSelected
                      ? `2px solid ${baseColor}`
                      : isRoad
                        ? '1px solid #334155'
                        : isWalkway
                          ? '1px dashed #64748b'
                          : `1.5px solid ${baseColor}60`,
                    borderRadius: isRoad || isWalkway ? 2 : 5,
                    zIndex: isSelected ? 20 : 10,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    boxShadow: isSelected
                      ? `0 0 0 2px ${baseColor}60, 0 4px 20px ${baseColor}30`
                      : is3D && !isRoad
                        ? `0 6px 0 ${baseColor}40, 0 0 0 1px ${baseColor}20`
                        : 'none',
                    transform: `rotate(${item.rotation}deg)`,
                    transition: 'box-shadow 0.1s, border-color 0.1s',
                    backgroundImage: isRoad
                      ? 'repeating-linear-gradient(90deg, #1e293b 0px, #1e293b 48px, #243048 48px, #243048 50px)'
                      : isWalkway
                        ? 'repeating-linear-gradient(45deg, #334155 0px, #334155 3px, transparent 3px, transparent 8px)'
                        : item.type === 'speedbump'
                          ? 'repeating-linear-gradient(90deg, #f59e0b40 0px, #f59e0b40 8px, transparent 8px, transparent 16px)'
                          : 'none',
                  }}
                >
                  {/* Status overlay */}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backgroundColor: getStatusOverlay(item.status),
                      borderRadius: 'inherit',
                      pointerEvents: 'none',
                    }}
                  />

                  {/* Icon */}
                  {!isRoad && !isWalkway && (
                    <div style={{ color: baseColor, opacity: 0.9, marginBottom: 2, zIndex: 1 }}>
                      {toolDef?.icon}
                    </div>
                  )}

                  {/* Label */}
                  {!isRoad && item.label && (
                    <span
                      style={{
                        color: '#e2e8f0',
                        fontSize: Math.max(8, 11 - item.label.length),
                        fontWeight: 700,
                        fontFamily: 'monospace',
                        lineHeight: 1,
                        zIndex: 1,
                        textAlign: 'center',
                      }}
                    >
                      {item.label}
                    </span>
                  )}

                  {/* EV bolt */}
                  {item.type === 'ev' && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 2,
                        right: 3,
                        color: '#eab308',
                        fontSize: 8,
                      }}
                    >
                      ⚡
                    </div>
                  )}
                  {/* VIP crown */}
                  {item.type === 'vip' && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 2,
                        right: 3,
                        color: '#a855f7',
                        fontSize: 8,
                      }}
                    >
                      ♛
                    </div>
                  )}
                  {/* Disabled */}
                  {item.type === 'disabled' && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 2,
                        right: 3,
                        color: '#60a5fa',
                        fontSize: 8,
                      }}
                    >
                      ♿
                    </div>
                  )}
                </div>
              );
            })}

            {/* Deselect on background click */}
            <div
              style={{ position: 'absolute', inset: 0, zIndex: 0 }}
              onClick={() => {
                setSelectedId(null);
              }}
            />
          </div>

          {/* Hint overlay */}
          {items.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center space-y-3">
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-700 flex items-center justify-center mx-auto">
                  <Grid3X3 className="w-7 h-7 text-slate-700" />
                </div>
                <p className="text-sm font-semibold text-slate-600">Canvas is empty</p>
                <p className="text-xs text-slate-700">
                  Select a tool from the left panel and click the grid
                  <br />
                  or use Auto-Fill to generate a layout
                </p>
              </div>
            </div>
          )}

          {/* Keyboard hints */}
          <div className="absolute bottom-3 left-3 flex items-center gap-3 pointer-events-none">
            <span className="text-[10px] text-slate-700 font-mono">Alt+Drag to pan</span>
            <span className="text-[10px] text-slate-700 font-mono">Scroll to zoom</span>
            <span className="text-[10px] text-slate-700 font-mono">Del to remove</span>
          </div>
        </div>

        {/* ── RIGHT INSPECTOR PANEL ───────────────────────────────────────── */}
        <div className="w-64 bg-[#111827] border-l border-slate-800 flex flex-col overflow-y-auto shrink-0">
          {selectedItem ? (
            <>
              {/* Inspector header */}
              <div className="p-4 border-b border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold text-slate-200">Inspector</h3>
                  <button
                    onClick={() => setSelectedId(null)}
                    className="w-6 h-6 rounded flex items-center justify-center hover:bg-slate-700 text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 3,
                      backgroundColor: getItemColor(selectedItem, 'normal'),
                    }}
                  />
                  <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                    {selectedItem.type}
                  </span>
                  <span className="ml-auto text-[10px] text-slate-600 font-mono">
                    [{selectedItem.col},{selectedItem.row}]
                  </span>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Label */}
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                    Slot ID / Label
                  </label>
                  <input
                    className="w-full bg-slate-800 border border-slate-700 rounded-[4px] px-3 py-2 text-sm text-slate-200 font-mono"
                    value={selectedItem.label}
                    onChange={(e) => updateItem(selectedItem.id, { label: e.target.value })}
                  />
                </div>

                {/* Type (slots only) */}
                {SLOT_TOOLS.some((t) => t.type === selectedItem.type) && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      Slot Type
                    </label>
                    <select
                      className="w-full bg-slate-800 border border-slate-700 rounded-[4px] px-3 py-2 text-sm text-slate-300"
                      value={selectedItem.type}
                      onChange={(e) =>
                        updateItem(selectedItem.id, { type: e.target.value as SlotType })
                      }
                    >
                      {SLOT_TOOLS.map((t) => (
                        <option key={t.type} value={t.type}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Status */}
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                    Status
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['available', 'reserved', 'occupied', 'blocked'] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => updateItem(selectedItem.id, { status: s })}
                        className={`py-1.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider border transition-all ${
                          selectedItem.status === s
                            ? s === 'available'
                              ? 'bg-green-500/20 border-green-500/40 text-green-300'
                              : s === 'reserved'
                                ? 'bg-yellow-500/20 border-yellow-500/40 text-yellow-300'
                                : s === 'occupied'
                                  ? 'bg-red-500/20 border-red-500/40 text-red-300'
                                  : 'bg-slate-600/40 border-slate-500/40 text-slate-400'
                            : 'bg-slate-800 border-slate-700 text-slate-600 hover:border-slate-600'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pricing (slots only) */}
                {SLOT_TOOLS.some((t) => t.type === selectedItem.type) && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      Hourly Rate (TZS)
                    </label>
                    <input
                      className="w-full bg-slate-800 border border-slate-700 rounded-[4px] px-3 py-2 text-sm text-slate-200 font-mono"
                      type="number"
                      step="500"
                      min="0"
                      value={selectedItem.hourlyRate ?? 2000}
                      onChange={(e) =>
                        updateItem(selectedItem.id, { hourlyRate: parseInt(e.target.value) })
                      }
                    />
                  </div>
                )}

                {/* Rotation */}
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                    Rotation
                  </label>
                  <div className="grid grid-cols-4 gap-1">
                    {([0, 90, 180, 270] as const).map((r) => (
                      <button
                        key={r}
                        onClick={() => updateItem(selectedItem.id, { rotation: r })}
                        className={`py-1.5 rounded-[4px] text-[10px] font-mono border transition-all ${selectedItem.rotation === r ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300' : 'bg-slate-800 border-slate-700 text-slate-600 hover:border-slate-600'}`}
                      >
                        {r}°
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sensor / Camera */}
                <div className="space-y-3 p-3 rounded-[8px] bg-slate-900/50 border border-slate-800">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    Device Assignment
                  </p>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-600 uppercase tracking-wider">
                      Camera ID
                    </label>
                    <input
                      className="w-full bg-slate-800 border border-slate-700 rounded-[4px] px-2 py-1.5 text-xs text-slate-400 font-mono"
                      placeholder="cam-zone-A-01"
                      value={selectedItem.cameraId ?? ''}
                      onChange={(e) => updateItem(selectedItem.id, { cameraId: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-600 uppercase tracking-wider">
                      IoT Sensor ID
                    </label>
                    <input
                      className="w-full bg-slate-800 border border-slate-700 rounded-[4px] px-2 py-1.5 text-xs text-slate-400 font-mono"
                      placeholder="sensor-A-01"
                      value={selectedItem.sensorId ?? ''}
                      onChange={(e) => updateItem(selectedItem.id, { sensorId: e.target.value })}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => duplicateItem(selectedItem)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-[6px] bg-slate-800 border border-slate-700 text-slate-400 hover:text-slate-200 text-xs font-semibold transition"
                  >
                    <Copy className="w-3.5 h-3.5" /> Duplicate
                  </button>
                  <button
                    onClick={() => {
                      setItems((prev) => prev.filter((i) => i.id !== selectedItem.id));
                      setSelectedId(null);
                    }}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-[6px] bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 text-xs font-semibold transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* No selection state + stats */
            <div className="p-4 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-400 mb-1">Layout Stats</h3>
                <p className="text-[10px] text-slate-600">
                  Click a slot on the canvas to inspect it
                </p>
              </div>

              <div className="space-y-2">
                {[
                  { label: 'Total Slots', value: slotItems.length, color: 'text-slate-300' },
                  {
                    label: 'Available',
                    value: slotItems.length - occupied - reserved,
                    color: 'text-green-400',
                  },
                  { label: 'Occupied', value: occupied, color: 'text-red-400' },
                  { label: 'Reserved', value: reserved, color: 'text-yellow-400' },
                  {
                    label: 'Structures',
                    value: items.length - slotItems.length,
                    color: 'text-slate-500',
                  },
                ].map(({ label, value, color }) => (
                  <div key={label} className="flex justify-between items-center text-xs">
                    <span className="text-slate-600">{label}</span>
                    <span className={`font-bold font-mono ${color}`}>{value}</span>
                  </div>
                ))}
              </div>

              {slotItems.length > 0 && (
                <>
                  <div className="h-px bg-slate-800" />
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      Revenue Estimate
                    </p>
                    <p className="text-xs text-slate-600">
                      Based on 65% avg occupancy × 12hr/day × 30 days
                    </p>
                    <p className="text-lg font-bold text-green-400 font-mono">
                      {(estRevenue / 1000000).toFixed(1)}M TZS
                      <span className="text-xs text-slate-600 font-normal ml-1">/mo</span>
                    </p>
                  </div>

                  {/* Breakdown bar */}
                  <div className="space-y-1">
                    <p className="text-[10px] text-slate-600">Slot type breakdown</p>
                    <div className="flex h-2 rounded-full overflow-hidden gap-px">
                      {SLOT_TOOLS.map((t) => {
                        const count = slotItems.filter((i) => i.type === t.type).length;
                        if (count === 0) return null;
                        return (
                          <div
                            key={t.type}
                            style={{ backgroundColor: t.color, flex: count }}
                            title={`${t.label}: ${count}`}
                          />
                        );
                      })}
                    </div>
                    <div className="flex flex-wrap gap-x-2 gap-y-1 mt-1">
                      {SLOT_TOOLS.map((t) => {
                        const count = slotItems.filter((i) => i.type === t.type).length;
                        if (count === 0) return null;
                        return (
                          <span
                            key={t.type}
                            className="text-[10px] font-mono"
                            style={{ color: t.color }}
                          >
                            {count} {t.label.split(' ')[0]}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* Legend */}
              <div className="h-px bg-slate-800" />
              <div className="space-y-1.5">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  Status Legend
                </p>
                {[
                  { color: '#22c55e', label: 'Available' },
                  { color: '#ef4444', label: 'Occupied' },
                  { color: '#eab308', label: 'Reserved' },
                  { color: '#64748b', label: 'Blocked' },
                ].map(({ color, label }) => (
                  <div key={label} className="flex items-center gap-2 text-xs text-slate-500">
                    <span
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 2,
                        backgroundColor: color + '60',
                        border: `1.5px solid ${color}80`,
                        display: 'inline-block',
                        flexShrink: 0,
                      }}
                    />
                    {label}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Auto-gen modal */}
      {showAutoGen && (
        <AutoGenModal
          onClose={() => setShowAutoGen(false)}
          onGenerate={(generated) => setItems(generated)}
        />
      )}
    </div>
  );
}
