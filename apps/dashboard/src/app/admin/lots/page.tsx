'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

import { api } from '../../../lib/api';
import { Lot } from '@paki/shared-types';
import { formatTZS } from '@paki/shared-utils';
import {
  MapPin,
  Plus,
  Camera,
  Sliders,
  ArrowUpRight,
  X,
  ChevronRight,
  LayoutGrid,
  DollarSign,
  Clock,
  Check,
  Building2,
  Globe,
  Phone,
  AlertCircle,
  Trash2,
  Edit2,
  Tag,
  Layers,
  Calendar,
  Moon,
  Sun,
  Zap,
  Clock3,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
type ModalView = null | 'add-lot' | 'pricing' | 'time-rules';
type PricingRule = {
  id: string;
  name: string;
  type: 'hourly' | 'flat' | 'daily' | 'event';
  rate: number;
  minHours?: number;
  maxHours?: number;
  description: string;
};
type TimeRule = {
  id: string;
  name: string;
  days: string[];
  openTime: string;
  closeTime: string;
  is24Hours: boolean;
  type: 'regular' | 'peak' | 'holiday';
};
type Zone = {
  id: string;
  name: string;
  rows: number;
  cols: number;
  prefix: string;
  vehicleTypes: string[];
};

const ALL_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const VEHICLE_TYPES = ['Car', 'SUV', 'Truck', 'Motorcycle', 'Van', 'Bus'];

const defaultPricingRules: PricingRule[] = [
  {
    id: 'pr-1',
    name: 'Standard Hourly',
    type: 'hourly',
    rate: 2000,
    description: 'Default rate per hour',
  },
  {
    id: 'pr-2',
    name: 'Peak Hour Premium',
    type: 'hourly',
    rate: 3500,
    minHours: 1,
    maxHours: 3,
    description: 'Weekday 07:00–10:00 & 17:00–20:00',
  },
  {
    id: 'pr-3',
    name: 'All-Day Flat Rate',
    type: 'daily',
    rate: 15000,
    description: 'Single entry, unlimited duration up to 24h',
  },
];

const defaultTimeRules: TimeRule[] = [
  {
    id: 'tr-1',
    name: 'Weekday Hours',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    openTime: '06:00',
    closeTime: '22:00',
    is24Hours: false,
    type: 'regular',
  },
  {
    id: 'tr-2',
    name: 'Weekend Hours',
    days: ['Sat', 'Sun'],
    openTime: '07:00',
    closeTime: '23:00',
    is24Hours: false,
    type: 'regular',
  },
];

const defaultZones: Zone[] = [
  { id: 'zone-a', name: 'Zone A', rows: 2, cols: 5, prefix: 'A', vehicleTypes: ['Car', 'SUV'] },
  {
    id: 'zone-b',
    name: 'Zone B',
    rows: 2,
    cols: 5,
    prefix: 'B',
    vehicleTypes: ['Car', 'SUV', 'Truck'],
  },
];

// ─── Step Indicator ───────────────────────────────────────────────────────────
function StepIndicator({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div className="flex items-center gap-0">
      {steps.map((step, i) => (
        <React.Fragment key={step}>
          <div className="flex items-center gap-1.5">
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                i < current
                  ? 'bg-indigo-650 text-white'
                  : i === current
                    ? 'bg-indigo-500 text-white'
                    : 'bg-surface-700 text-slate-500 border border-surface-600'
              }`}
            >
              {i < current ? <Check className="w-3 h-3" /> : i + 1}
            </div>
            <span
              className={`text-[10px] font-semibold uppercase tracking-wider hidden sm:block ${i === current ? 'text-slate-200' : i < current ? 'text-indigo-400' : 'text-slate-500'}`}
            >
              {step}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={`h-px w-8 mx-2 ${i < current ? 'bg-indigo-650' : 'bg-surface-600'}`} />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

// ─── Add Lot Modal (Multi-step) ───────────────────────────────────────────────
function AddLotModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (lot: Partial<Lot>) => void;
}) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '',
    address: '',
    city: 'Dar es Salaam',
    phone: '',
    website: '',
    hourlyRate: '2000',
    totalSlots: '24',
    currency: 'TZS',
    timezone: 'Africa/Dar_es_Salaam',
    isActive: true,
  });

  const steps = ['Details', 'Location', 'Config'];

  const update = (k: string, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = () => {
    onSave({
      name: form.name,
      address: `${form.address}, ${form.city}`,
      hourlyRate: parseInt(form.hourlyRate),
      totalSlots: parseInt(form.totalSlots),
      availableSlots: parseInt(form.totalSlots),
      currency: 'TZS',
      timezone: form.timezone,
      isActive: form.isActive,
      id: `lot-${form.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`,
      tenantId: 'tenant-1',
      location: { lat: -6.7925, lng: 39.2736 },
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg mx-4 card border border-surface-600 shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-surface-600">
          <div>
            <h2 className="text-lg font-bold text-slate-100 font-headline">
              Onboard New Parking Lot
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Register a new lot on the Paki platform</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-[4px] hover:bg-surface-700 flex items-center justify-center text-slate-500 hover:text-slate-300 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step indicator */}
        <div className="py-4">
          <StepIndicator steps={steps} current={step} />
        </div>

        {/* Step content */}
        <div className="space-y-4 min-h-[220px]">
          {step === 0 && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Lot Name *
                </label>
                <input
                  className="input w-full"
                  placeholder="e.g. Kariakoo Market Smart Parking"
                  value={form.name}
                  onChange={(e) => update('name', e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Phone Contact
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      className="input w-full pl-9"
                      placeholder="+255 ..."
                      value={form.phone}
                      onChange={(e) => update('phone', e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Website
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      className="input w-full pl-9"
                      placeholder="https://..."
                      value={form.website}
                      onChange={(e) => update('website', e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-[8px] bg-surface-900/40 border border-surface-600/60">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-300">Lot Status</p>
                  <p className="text-xs text-slate-500">
                    Set lot as active immediately after onboarding
                  </p>
                </div>
                <button
                  onClick={() => update('isActive', !form.isActive)}
                  className={`w-11 h-6 rounded-full transition-all relative ${form.isActive ? 'bg-indigo-600' : 'bg-surface-600'}`}
                >
                  <span
                    className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${form.isActive ? 'left-6' : 'left-1'}`}
                  />
                </button>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Street Address *
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    className="input w-full pl-9"
                    placeholder="e.g. Ali Hassan Mwinyi Rd"
                    value={form.address}
                    onChange={(e) => update('address', e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    City
                  </label>
                  <select
                    className="input w-full"
                    value={form.city}
                    onChange={(e) => update('city', e.target.value)}
                  >
                    <option>Dar es Salaam</option>
                    <option>Arusha</option>
                    <option>Mwanza</option>
                    <option>Dodoma</option>
                    <option>Zanzibar</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Timezone
                  </label>
                  <select
                    className="input w-full"
                    value={form.timezone}
                    onChange={(e) => update('timezone', e.target.value)}
                  >
                    <option value="Africa/Dar_es_Salaam">EAT (UTC+3)</option>
                    <option value="Africa/Nairobi">Nairobi (UTC+3)</option>
                  </select>
                </div>
              </div>
              <div className="p-3 rounded-[8px] bg-indigo-500/5 border border-indigo-500/20 flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                <p className="text-xs text-indigo-300 leading-relaxed">
                  After onboarding, you can set precise GPS coordinates and draw the slot polygon
                  layout from the Lot Settings panel.
                </p>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Total Slots *
                  </label>
                  <input
                    className="input w-full"
                    type="number"
                    min="1"
                    max="2000"
                    placeholder="24"
                    value={form.totalSlots}
                    onChange={(e) => update('totalSlots', e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Currency
                  </label>
                  <select
                    className="input w-full"
                    value={form.currency}
                    onChange={(e) => update('currency', e.target.value)}
                  >
                    <option value="TZS">TZS — Tanzanian Shilling</option>
                    <option value="USD">USD — US Dollar</option>
                    <option value="KES">KES — Kenyan Shilling</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Base Hourly Rate ({form.currency})
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-mono font-bold">
                    TZS
                  </span>
                  <input
                    className="input w-full pl-12"
                    type="number"
                    min="500"
                    step="500"
                    value={form.hourlyRate}
                    onChange={(e) => update('hourlyRate', e.target.value)}
                  />
                </div>
                <p className="text-[10px] text-slate-500">
                  This sets the default tariff. Fine-grained pricing rules can be configured after
                  onboarding.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex gap-3 pt-5 border-t border-surface-600 mt-4">
          {step > 0 ? (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="btn-ghost flex-1 border border-surface-600"
            >
              Back
            </button>
          ) : (
            <button onClick={onClose} className="btn-ghost flex-1 border border-surface-600">
              Cancel
            </button>
          )}
          {step < steps.length - 1 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              disabled={step === 0 && !form.name}
              className="btn-admin flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!form.name || !form.address}
              className="btn-admin flex-1 disabled:opacity-50"
            >
              <Check className="w-4 h-4" /> Onboard Lot
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Pricing Rules Modal ──────────────────────────────────────────────────────
function PricingModal({ lot, onClose }: { lot: Lot; onClose: () => void }) {
  const [rules, setRules] = useState<PricingRule[]>(defaultPricingRules);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<PricingRule>>({});

  const TYPE_LABELS: Record<PricingRule['type'], string> = {
    hourly: 'Per Hour',
    flat: 'Flat Fee',
    daily: 'Full Day',
    event: 'Event Rate',
  };
  const TYPE_COLORS: Record<PricingRule['type'], string> = {
    hourly: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
    flat: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
    daily: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    event: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  };

  const startEdit = (rule: PricingRule) => {
    setEditingId(rule.id);
    setForm({ ...rule });
  };

  const saveEdit = () => {
    if (!editingId) return;
    setRules((prev) =>
      prev.map((r) => (r.id === editingId ? ({ ...r, ...form } as PricingRule) : r)),
    );
    setEditingId(null);
    setForm({});
  };

  const addNew = () => {
    const newRule: PricingRule = {
      id: `pr-${Date.now()}`,
      name: 'New Rule',
      type: 'hourly',
      rate: lot.hourlyRate,
      description: '',
    };
    setRules((prev) => [...prev, newRule]);
    startEdit(newRule);
  };

  const deleteRule = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setForm({});
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl mx-4 card border border-surface-600 shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-surface-600 sticky top-0 bg-surface-800 z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[6px] bg-amber-500/15 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Pricing Rules</h2>
              <p className="text-xs text-slate-500">
                {lot.name} · Base rate {formatTZS(lot.hourlyRate)}/hr
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-[4px] hover:bg-surface-700 flex items-center justify-center text-slate-500 hover:text-slate-300 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 mt-4">
          {rules.map((rule) => (
            <div
              key={rule.id}
              className={`rounded-[8px] border transition-all ${editingId === rule.id ? 'border-amber-500/40 bg-amber-500/5' : 'border-surface-600 bg-surface-900/30'}`}
            >
              {editingId === rule.id ? (
                <div className="p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                        Rule Name
                      </label>
                      <input
                        className="input w-full text-sm"
                        value={form.name || ''}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                        Type
                      </label>
                      <select
                        className="input w-full text-sm"
                        value={form.type}
                        onChange={(e) =>
                          setForm((f) => ({ ...f, type: e.target.value as PricingRule['type'] }))
                        }
                      >
                        <option value="hourly">Per Hour</option>
                        <option value="flat">Flat Fee</option>
                        <option value="daily">Full Day</option>
                        <option value="event">Event Rate</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                        Rate (TZS)
                      </label>
                      <input
                        className="input w-full text-sm"
                        type="number"
                        min="0"
                        step="500"
                        value={form.rate || ''}
                        onChange={(e) => setForm((f) => ({ ...f, rate: parseInt(e.target.value) }))}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                        Min Hours
                      </label>
                      <input
                        className="input w-full text-sm"
                        type="number"
                        min="0"
                        placeholder="—"
                        value={form.minHours ?? ''}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            minHours: e.target.value ? parseInt(e.target.value) : undefined,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                        Max Hours
                      </label>
                      <input
                        className="input w-full text-sm"
                        type="number"
                        min="0"
                        placeholder="—"
                        value={form.maxHours ?? ''}
                        onChange={(e) =>
                          setForm((f) => ({
                            ...f,
                            maxHours: e.target.value ? parseInt(e.target.value) : undefined,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                      Description
                    </label>
                    <input
                      className="input w-full text-sm"
                      placeholder="When does this rule apply?"
                      value={form.description || ''}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingId(null);
                        setForm({});
                      }}
                      className="btn-ghost text-xs border border-surface-600 py-1.5"
                    >
                      Discard
                    </button>
                    <button onClick={saveEdit} className="btn-admin text-xs py-1.5">
                      <Check className="w-3.5 h-3.5" /> Save Rule
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 flex items-center gap-3">
                  <div
                    className={`px-2 py-0.5 rounded-[4px] border text-[9px] font-bold uppercase tracking-wider font-mono shrink-0 ${TYPE_COLORS[rule.type]}`}
                  >
                    {TYPE_LABELS[rule.type]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-200 truncate">{rule.name}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {rule.description || 'No description'}
                    </p>
                  </div>
                  <p className="text-sm font-bold font-mono text-amber-400 shrink-0">
                    {formatTZS(rule.rate)}
                    {rule.type === 'hourly' ? '/hr' : rule.type === 'daily' ? '/day' : ''}
                  </p>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => startEdit(rule)}
                      className="w-7 h-7 rounded-[4px] hover:bg-surface-700 flex items-center justify-center text-slate-500 hover:text-slate-300 transition"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteRule(rule.id)}
                      className="w-7 h-7 rounded-[4px] hover:bg-red-500/10 flex items-center justify-center text-slate-500 hover:text-red-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}

          <button
            onClick={addNew}
            className="w-full border-2 border-dashed border-surface-600 hover:border-amber-500/40 hover:bg-amber-500/5 rounded-[8px] p-3 flex items-center justify-center gap-2 text-slate-500 hover:text-amber-400 text-xs font-semibold transition-all"
          >
            <Plus className="w-4 h-4" /> Add Pricing Rule
          </button>
        </div>

        <div className="flex justify-end gap-3 mt-5 pt-4 border-t border-surface-600">
          <button onClick={onClose} className="btn-ghost border border-surface-600">
            Cancel
          </button>
          <button onClick={onClose} className="btn-admin">
            <Check className="w-4 h-4" /> Save Pricing
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Time Rules Modal ─────────────────────────────────────────────────────────
function TimeRulesModal({ lot, onClose }: { lot: Lot; onClose: () => void }) {
  const [rules, setRules] = useState<TimeRule[]>(defaultTimeRules);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<TimeRule>>({});

  const TYPE_META: Record<
    TimeRule['type'],
    { label: string; color: string; icon: React.ReactNode }
  > = {
    regular: {
      label: 'Regular',
      color: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
      icon: <Clock3 className="w-3.5 h-3.5" />,
    },
    peak: {
      label: 'Peak',
      color: 'bg-red-500/15 text-red-400 border-red-500/30',
      icon: <Zap className="w-3.5 h-3.5" />,
    },
    holiday: {
      label: 'Holiday',
      color: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
      icon: <Calendar className="w-3.5 h-3.5" />,
    },
  };

  const startEdit = (rule: TimeRule) => {
    setEditingId(rule.id);
    setForm({ ...rule });
  };

  const saveEdit = () => {
    if (!editingId) return;
    setRules((prev) => prev.map((r) => (r.id === editingId ? ({ ...r, ...form } as TimeRule) : r)));
    setEditingId(null);
    setForm({});
  };

  const addNew = () => {
    const rule: TimeRule = {
      id: `tr-${Date.now()}`,
      name: 'New Schedule',
      days: ['Mon'],
      openTime: '08:00',
      closeTime: '20:00',
      is24Hours: false,
      type: 'regular',
    };
    setRules((prev) => [...prev, rule]);
    startEdit(rule);
  };

  const deleteRule = (id: string) => {
    setRules((prev) => prev.filter((r) => r.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setForm({});
    }
  };

  const toggleDay = (day: string) => {
    const curr = form.days || [];
    const updated = curr.includes(day) ? curr.filter((d) => d !== day) : [...curr, day];
    setForm((f) => ({ ...f, days: updated }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl mx-4 card border border-surface-600 shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-surface-600 sticky top-0 bg-surface-800 z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[6px] bg-brand-500/15 flex items-center justify-center">
              <Clock className="w-5 h-5 text-brand-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Operating Hours & Time Rules</h2>
              <p className="text-xs text-slate-500">{lot.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-[4px] hover:bg-surface-700 flex items-center justify-center text-slate-500 hover:text-slate-300 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 mt-4">
          {rules.map((rule) => {
            const meta = TYPE_META[rule.type];
            return (
              <div
                key={rule.id}
                className={`rounded-[8px] border transition-all ${editingId === rule.id ? 'border-brand-500/40 bg-brand-500/5' : 'border-surface-600 bg-surface-900/30'}`}
              >
                {editingId === rule.id ? (
                  <div className="p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                          Schedule Name
                        </label>
                        <input
                          className="input w-full text-sm"
                          value={form.name || ''}
                          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                          Type
                        </label>
                        <select
                          className="input w-full text-sm"
                          value={form.type}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, type: e.target.value as TimeRule['type'] }))
                          }
                        >
                          <option value="regular">Regular</option>
                          <option value="peak">Peak</option>
                          <option value="holiday">Holiday</option>
                        </select>
                      </div>
                    </div>

                    {/* Days of week */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                        Active Days
                      </label>
                      <div className="flex gap-1.5">
                        {ALL_DAYS.map((day) => (
                          <button
                            key={day}
                            onClick={() => toggleDay(day)}
                            className={`flex-1 py-1.5 rounded-[4px] text-[10px] font-bold border transition-all ${
                              (form.days || []).includes(day)
                                ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                                : 'bg-surface-700/40 text-slate-500 border-surface-600 hover:border-slate-500'
                            }`}
                          >
                            {day}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 24h toggle */}
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setForm((f) => ({ ...f, is24Hours: !f.is24Hours }))}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-[4px] border text-xs font-semibold transition-all ${
                          form.is24Hours
                            ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                            : 'bg-surface-700/40 text-slate-500 border-surface-600'
                        }`}
                      >
                        {form.is24Hours ? (
                          <Sun className="w-3.5 h-3.5" />
                        ) : (
                          <Moon className="w-3.5 h-3.5" />
                        )}
                        {form.is24Hours ? '24 Hours Open' : 'Set Hours'}
                      </button>
                    </div>

                    {!form.is24Hours && (
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                            Opens At
                          </label>
                          <input
                            className="input w-full text-sm font-mono"
                            type="time"
                            value={form.openTime || '08:00'}
                            onChange={(e) => setForm((f) => ({ ...f, openTime: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                            Closes At
                          </label>
                          <input
                            className="input w-full text-sm font-mono"
                            type="time"
                            value={form.closeTime || '20:00'}
                            onChange={(e) => setForm((f) => ({ ...f, closeTime: e.target.value }))}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingId(null);
                          setForm({});
                        }}
                        className="btn-ghost text-xs border border-surface-600 py-1.5"
                      >
                        Discard
                      </button>
                      <button onClick={saveEdit} className="btn-admin text-xs py-1.5">
                        <Check className="w-3.5 h-3.5" /> Save Schedule
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 flex items-center gap-3">
                    <div
                      className={`flex items-center gap-1.5 px-2 py-0.5 rounded-[4px] border text-[9px] font-bold uppercase tracking-wider font-mono shrink-0 ${meta.color}`}
                    >
                      {meta.icon} {meta.label}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-200 truncate">{rule.name}</p>
                      <p className="text-xs text-slate-500 font-mono">
                        {rule.days.join(', ')} ·{' '}
                        {rule.is24Hours ? '24h open' : `${rule.openTime} – ${rule.closeTime}`}
                      </p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => startEdit(rule)}
                        className="w-7 h-7 rounded-[4px] hover:bg-surface-700 flex items-center justify-center text-slate-500 hover:text-slate-300 transition"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteRule(rule.id)}
                        className="w-7 h-7 rounded-[4px] hover:bg-red-500/10 flex items-center justify-center text-slate-500 hover:text-red-400 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <button
            onClick={addNew}
            className="w-full border-2 border-dashed border-surface-600 hover:border-brand-500/40 hover:bg-brand-500/5 rounded-[8px] p-3 flex items-center justify-center gap-2 text-slate-500 hover:text-brand-400 text-xs font-semibold transition-all"
          >
            <Plus className="w-4 h-4" /> Add Schedule
          </button>
        </div>

        <div className="flex justify-end gap-3 mt-5 pt-4 border-t border-surface-600">
          <button onClick={onClose} className="btn-ghost border border-surface-600">
            Cancel
          </button>
          <button onClick={onClose} className="btn-admin">
            <Check className="w-4 h-4" /> Save Hours
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function AdminLotsPage() {
  const [lots, setLots] = useState<Lot[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalView>(null);
  const [activeLot, setActiveLot] = useState<Lot | null>(null);

  useEffect(() => {
    api.lots.list().then((res) => {
      setLots(res);
      setLoading(false);
    });
  }, []);

  const openModal = (view: ModalView, lot?: Lot) => {
    if (lot) setActiveLot(lot);
    setModal(view);
  };

  const closeModal = () => {
    setModal(null);
    setActiveLot(null);
  };

  const handleAddLot = (lot: Partial<Lot>) => {
    setLots((prev) => [...prev, lot as Lot]);
  };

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
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6 animate-fade-in relative">
        {/* Background ambient glows */}
        <div className="absolute top-0 left-0 w-80 h-80 bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none animate-pulse-slow" />

        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-100 font-headline">Parking Lots</h1>
            <p className="text-xs text-slate-500 mt-1">
              {lots.length} registered lots · Manage layout, pricing, and operating hours
            </p>
          </div>
          <button className="btn-admin" onClick={() => openModal('add-lot')}>
            <Plus className="w-5 h-5" />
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
                className="card flex flex-col justify-between relative overflow-hidden group border border-surface-600"
              >
                {/* Header Info */}
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-[6px] bg-indigo-500/10 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-200 group-hover:text-indigo-400 transition-colors leading-tight">
                          {lot.name}
                        </h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{lot.address.split(',')[0]}</span>
                        </p>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider border shrink-0 ${
                        lot.isActive
                          ? 'bg-brand-500/15 text-brand-400 border-brand-500/25'
                          : 'bg-red-500/15 text-red-400 border-red-500/25'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${lot.isActive ? 'bg-brand-500' : 'bg-red-500'}`}
                      />
                      {lot.isActive ? 'Live' : 'Offline'}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-mono text-slate-400">
                      <span>Occupancy</span>
                      <span>
                        {lot.availableSlots}/{lot.totalSlots} free
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-surface-600 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${statusRate > 85 ? 'bg-red-500' : statusRate > 60 ? 'bg-amber-500' : 'bg-brand-400'}`}
                        style={{ width: `${statusRate}%` }}
                      />
                    </div>
                  </div>

                  {/* Stats row */}
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="p-2 rounded-[6px] bg-surface-900/50 border border-surface-600/60">
                      <p className="text-[9px] text-slate-500 uppercase tracking-wider">Rate</p>
                      <p className="font-bold text-slate-200 font-mono mt-0.5">
                        {formatTZS(lot.hourlyRate)}/hr
                      </p>
                    </div>
                    <div className="p-2 rounded-[6px] bg-surface-900/50 border border-surface-600/60">
                      <p className="text-[9px] text-slate-500 uppercase tracking-wider">Slots</p>
                      <p className="font-bold text-slate-200 font-mono mt-0.5">{lot.totalSlots}</p>
                    </div>
                    <div className="p-2 rounded-[6px] bg-surface-900/50 border border-surface-600/60">
                      <p className="text-[9px] text-slate-500 uppercase tracking-wider">Cameras</p>
                      <p className="font-bold text-slate-200 font-mono mt-0.5 flex items-center gap-1">
                        <Camera className="w-3.5 h-3.5 text-slate-400" /> 3
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="pt-4 mt-4 border-t border-surface-600/50 space-y-2">
                  <Link href={`/admin/lots/${lot.id}/slots`} className="block">
                    <button className="w-full btn-ghost border border-indigo-500/30 hover:bg-indigo-500/10 hover:text-indigo-300 text-xs py-2 text-indigo-400 justify-center gap-2">
                      <LayoutGrid className="w-4 h-4" />
                      <span>View Slot Map</span>
                      <ArrowUpRight className="w-4 h-4 ml-auto" />
                    </button>
                  </Link>
                  <div className="grid grid-cols-3 gap-2">
                    <Link href={`/admin/lots/${lot.id}/layout`}>
                      <button className="flex flex-col items-center gap-1 p-2 rounded-[6px] border border-surface-600 bg-surface-900/30 hover:border-indigo-500/40 hover:bg-indigo-500/5 text-slate-500 hover:text-indigo-300 transition-all group/btn w-full">
                        <Layers className="w-4 h-4" />
                        <span className="text-[9px] font-semibold uppercase tracking-wider">
                          Layout
                        </span>
                      </button>
                    </Link>
                    <button
                      onClick={() => openModal('pricing', lot)}
                      className="flex flex-col items-center gap-1 p-2 rounded-[6px] border border-surface-600 bg-surface-900/30 hover:border-amber-500/40 hover:bg-amber-500/5 text-slate-500 hover:text-amber-300 transition-all"
                    >
                      <Tag className="w-4 h-4" />
                      <span className="text-[9px] font-semibold uppercase tracking-wider">
                        Pricing
                      </span>
                    </button>
                    <button
                      onClick={() => openModal('time-rules', lot)}
                      className="flex flex-col items-center gap-1 p-2 rounded-[6px] border border-surface-600 bg-surface-900/30 hover:border-brand-500/40 hover:bg-brand-500/5 text-slate-500 hover:text-brand-300 transition-all"
                    >
                      <Clock className="w-4 h-4" />
                      <span className="text-[9px] font-semibold uppercase tracking-wider">
                        Hours
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Add lot CTA card */}
          <button
            onClick={() => openModal('add-lot')}
            className="card border-2 border-dashed border-surface-600 hover:border-indigo-500/50 hover:bg-indigo-500/5 flex flex-col items-center justify-center gap-3 min-h-[280px] text-slate-500 hover:text-indigo-400 transition-all group cursor-pointer"
          >
            <div className="w-14 h-14 rounded-full border-2 border-dashed border-surface-600 group-hover:border-indigo-500/40 flex items-center justify-center transition-all">
              <Plus className="w-7 h-7" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold">Onboard New Lot</p>
              <p className="text-xs text-slate-600 mt-0.5">Register a new parking property</p>
            </div>
          </button>
        </div>
      </div>

      {/* Modals */}
      {modal === 'add-lot' && <AddLotModal onClose={closeModal} onSave={handleAddLot} />}
      {modal === 'pricing' && activeLot && <PricingModal lot={activeLot} onClose={closeModal} />}
      {modal === 'time-rules' && activeLot && (
        <TimeRulesModal lot={activeLot} onClose={closeModal} />
      )}
    </>
  );
}
