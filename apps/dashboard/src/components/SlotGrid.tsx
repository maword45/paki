'use client';

import React, { useState, useEffect } from 'react';
import { Slot, SlotStatus } from '@paki/shared-types';
import {
  Camera,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Ban,
  Hourglass,
  X,
  Car,
  User,
  Smartphone,
  Check,
  Clock,
} from 'lucide-react';

interface SlotGridProps {
  slots: Slot[];
  onManualOverride: (slotId: string, newStatus: SlotStatus) => void;
}

// Map vehicle names to their 3D asset images in /public/vehicle-assets/
const VEHICLE_IMAGE_MAP: Record<string, string> = {
  'Toyota Alphard': '/vehicle-assets/toyota-alphard-pearl-white.png',
  'Toyota Alphard (Metallic)': '/vehicle-assets/toyota-alphard-metallic-gray.png',
  'Toyota Land Cruiser Prado': '/vehicle-assets/toyota-prado-charcoal.png',
  'Toyota Land Cruiser V8': '/vehicle-assets/toyota-land-cruiser-white.png',
  'Toyota Land Cruiser': '/vehicle-assets/toyota-land-cruiser-white-v200.png',
  'Toyota Hilux': '/vehicle-assets/toyota-hilux-white.png',
  'Toyota Hilux (Silver A)': '/vehicle-assets/toyota-hilux-silver-1.png',
  'Toyota Hilux (Silver B)': '/vehicle-assets/toyota-hilux-silver-2.png',
  'Toyota Hilux (Silver C)': '/vehicle-assets/toyota-hilux-silver-3.png',
  'Toyota Vigo': '/vehicle-assets/toyota-vigo-silver-1.png',
  'Toyota Vigo (Silver B)': '/vehicle-assets/toyota-vigo-silver-2.png',
  'Toyota RAV4': '/vehicle-assets/toyota-rav4-silver.png',
  'Toyota Fortuner': '/vehicle-assets/toyota-fortuner-black.png',
  'Toyota Noah': '/vehicle-assets/toyota-noah-white.png',
  'Toyota Vellfire': '/vehicle-assets/toyota-vellfire-white.png',
  'Toyota Rush': '/vehicle-assets/toyota-rush-pearl-white-1.png',
  'Toyota Rush (White B)': '/vehicle-assets/toyota-rush-pearl-white-2.png',
  'Toyota IST': '/vehicle-assets/toyota-ist-red.png',
  'Toyota Raize': '/vehicle-assets/toyota-raize-white.png',
  'Toyota Camry': '/vehicle-assets/toyota-camry-metallic-gray.png',
  'Toyota Corolla': '/vehicle-assets/toyota-corolla-silver.png',
  'Suzuki Jimny': '/vehicle-assets/suzuki-jimny-jungle-green.png',
  'BMW M5': '/vehicle-assets/bmw-m5-navy.png',
  'BMW X5': '/vehicle-assets/bmw-x5-black.png',
  'BYD Atto 3': '/vehicle-assets/byd-atto3-blue.png',
  'Ford Ranger': '/vehicle-assets/ford-ranger-white.png',
  'Ineos Grenadier': '/vehicle-assets/ineos-grenadier-sand.png',
  'Kia Sportage': '/vehicle-assets/kia-sportage-silver.png',
  'Land Rover Defender': '/vehicle-assets/land-rover-defender-green.png',
  'Land Rover Discovery': '/vehicle-assets/land-rover-discovery-white.png',
  'Lexus LX 570': '/vehicle-assets/lexus-lx570-pearl-white.png',
  'Mazda CX-30': '/vehicle-assets/mazda-cx30-soul-red.png',
  'Mazda CX-5': '/vehicle-assets/mazda-cx5-metallic-gray.png',
  'Nissan Juke': '/vehicle-assets/nissan-juke-red.png',
  'Nissan Patrol': '/vehicle-assets/nissan-patrol-white.png',
  'Nissan X-Trail': '/vehicle-assets/nissan-xtrail-silver.png',
  'Nissan X-Trail (Gray)': '/vehicle-assets/nissan-xtrail-metallic-gray.png',
  'Range Rover': '/vehicle-assets/range-rover-pearl-white.png',
  'Range Rover Sport': '/vehicle-assets/range-rover-metallic-gray.png',
  'Subaru Forester': '/vehicle-assets/subaru-forester-dark-blue.png',
  'Volkswagen Amarok': '/vehicle-assets/volkswagen-amarok-white.png',
  'Volvo XC90': '/vehicle-assets/volvo-xc90-silver.png',
};

function getVehicleImage(vehicleName: string): string | null {
  // Try exact match first
  if (VEHICLE_IMAGE_MAP[vehicleName]) return VEHICLE_IMAGE_MAP[vehicleName];
  // Try partial match
  const key = Object.keys(VEHICLE_IMAGE_MAP).find(
    (k) =>
      vehicleName.toLowerCase().includes(k.toLowerCase()) ||
      k.toLowerCase().includes(vehicleName.toLowerCase()),
  );
  return key ? VEHICLE_IMAGE_MAP[key] : null;
}

export default function SlotGrid({ slots, onManualOverride }: SlotGridProps) {
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);

  const getOccupantInfo = (slotId: string) => {
    const isReserved = slots.find((s) => s.id === slotId)?.status === SlotStatus.RESERVED;

    // Extract slot index/number for deterministic mapping
    const match = slotId.match(/-slot-(\d+)$/);
    const slotIndex = match ? parseInt(match[1], 10) : 1;

    // List all vehicle names
    const vehicleNames = Object.keys(VEHICLE_IMAGE_MAP);
    // Select one deterministically based on slot index
    const vehicleIndex = (slotIndex * 7) % vehicleNames.length;
    const vehicleName = vehicleNames[vehicleIndex];

    // Deterministic Tanzanian license plates
    const plateLetters = [
      'DFG',
      'GHY',
      'DLA',
      'EKS',
      'AMN',
      'BJZ',
      'CKW',
      'FTY',
      'HUR',
      'KPL',
      'MAX',
    ];
    const plateNum = ((100 + slotIndex * 43) % 900) + 100;
    const plateLetter = plateLetters[slotIndex % plateLetters.length];
    const plateNumber = `T ${plateNum} ${plateLetter}`;

    // Deterministic driver name and phone contact
    const drivers = [
      'Juma Hamisi',
      'Mary Massawe',
      'Athumani Juma',
      'Amani Temu',
      'Neema Mushi',
      'Emmanuel John',
      'Sarah Kessy',
      'Baraka Khalfan',
      'Fatma Ally',
      'Josephat Mwangi',
      'Sophia Kimaro',
      'David Lowassa',
      'Kelvin Mrema',
      'Grace Massawe',
      'Hassan Bakari',
      'Anna Shao',
    ];
    const driverName = drivers[slotIndex % drivers.length];
    const driverPhone = `+255 655 ${String(100000 + ((slotIndex * 12345) % 900000))}`;

    // Duration
    const durationHours = (slotIndex % 4) + 1;
    const duration = isReserved
      ? `Reserved (Exp. in ${30 + ((slotIndex * 10) % 60)}m)`
      : `${durationHours} Hour${durationHours > 1 ? 's' : ''}`;

    // Time remaining
    const timeLeft = isReserved
      ? `${30 + ((slotIndex * 10) % 60)}m`
      : `${Math.floor(durationHours * 60 - ((slotIndex * 7) % (durationHours * 30)))}m`;

    const amountVal = durationHours * 2000;
    const amount = `${amountVal.toLocaleString()} TZS`;

    const bookingRef = `BK-${8000 + ((slotIndex * 123) % 1999)}-PAKI`;

    const checkInHour = 12 + (Math.floor(slotIndex / 4) % 4);
    const checkInMin = (slotIndex * 12) % 60;
    const checkIn = `${String(checkInHour).padStart(2, '0')}:${String(checkInMin).padStart(2, '0')} EAT`;

    return {
      vehicleName,
      plateNumber,
      driverName,
      driverPhone,
      duration,
      timeLeft,
      amount,
      bookingRef,
      checkIn,
      services: [
        { name: 'YOLOv8 Plate Match', done: true },
        { name: 'Selcom Push Invoice Paid', done: true },
        { name: 'CCTV Feed Synced', done: slotIndex % 3 !== 0 },
      ],
    };
  };

  const [timeLeftMap, setTimeLeftMap] = useState<Record<string, number>>({});

  // Helper to parse time string like '42m' or '2h 10m' into total minutes
  const parseTimeToMinutes = (timeStr: string): number => {
    let mins = 0;
    const hourMatch = timeStr.match(/(\d+)\s*h/i);
    const minMatch = timeStr.match(/(\d+)\s*m/i);
    if (hourMatch) {
      mins += parseInt(hourMatch[1]) * 60;
    }
    if (minMatch) {
      mins += parseInt(minMatch[1]);
    }
    return mins || 15; // default fallback if unparseable
  };

  const formatMinutesToTime = (totalMins: number): string => {
    if (totalMins <= 0) return 'Expired';
    const hours = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    if (hours > 0) {
      return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
    }
    return `${mins}m`;
  };

  // Sync the time remaining countdown map when slots change
  useEffect(() => {
    const initialMap: Record<string, number> = {};
    slots.forEach((slot) => {
      if (slot.status === SlotStatus.OCCUPIED || slot.status === SlotStatus.RESERVED) {
        const info = getOccupantInfo(slot.id);
        initialMap[slot.id] = parseTimeToMinutes(info.timeLeft);
      }
    });
    setTimeLeftMap(initialMap);
  }, [slots]);

  // Tick the timers down every minute (60000 ms)
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeftMap((prev) => {
        const updated = { ...prev };
        let changed = false;
        Object.keys(updated).forEach((key) => {
          if (updated[key] > 0) {
            updated[key] -= 1;
            changed = true;
          }
        });
        return changed ? updated : prev;
      });
    }, 60000);
    return () => clearInterval(interval);
  }, []);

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
        return 'border-brand-500/20 bg-brand-500/5 hover:bg-brand-500/10 hover:border-brand-500/40 text-brand-400';
      case SlotStatus.OCCUPIED:
        return 'border-red-500/20 bg-red-500/5 hover:bg-red-500/10 hover:border-red-500/40 text-red-450';
      case SlotStatus.RESERVED:
        return 'border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 hover:border-amber-500/40 text-amber-400';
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {zoneSlots.map((slot) => {
                const isOccupied = slot.status === SlotStatus.OCCUPIED;
                const isReserved = slot.status === SlotStatus.RESERVED;
                const showInfo = isOccupied || isReserved;
                const info = showInfo ? getOccupantInfo(slot.id) : null;

                // Get timer countdown display
                let timeDisplay = '';
                if (showInfo && info) {
                  const minutesRemaining =
                    timeLeftMap[slot.id] !== undefined
                      ? timeLeftMap[slot.id]
                      : parseTimeToMinutes(info.timeLeft);
                  timeDisplay = formatMinutesToTime(minutesRemaining);
                }

                return (
                  <button
                    key={slot.id}
                    onClick={() => setSelectedSlot(slot)}
                    className={`border rounded-[8px] p-4 flex flex-col justify-between transition-all duration-150 relative cursor-pointer active:scale-95 text-left h-36 ${getStatusClass(
                      slot.status,
                    )} ${selectedSlot?.id === slot.id ? 'ring-2 ring-brand-500 border-transparent scale-[1.02] bg-brand-500/10' : ''}`}
                  >
                    {/* Top Row: Slot Label & Status Badge */}
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xl font-bold font-mono tracking-wider text-slate-200">
                        {slot.label}
                      </span>
                      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider font-mono px-2 py-0.5 rounded-[4px] bg-surface-900/60 border border-surface-600/30">
                        <span className={getDotClass(slot.status)} />
                        <span>{isReserved ? 'Rsvd' : isOccupied ? 'Occ' : 'Free'}</span>
                      </div>
                    </div>

                    {showInfo && info ? (
                      <div className="space-y-1.5 w-full mt-2 font-sans">
                        {/* Vehicle image + name row */}
                        <div className="flex items-center justify-between text-xs gap-2">
                          {/* Mini vehicle thumbnail */}
                          {getVehicleImage(info.vehicleName) ? (
                            <img
                              src={getVehicleImage(info.vehicleName)!}
                              alt={info.vehicleName}
                              className="h-8 w-16 object-contain shrink-0 rounded-[2px] bg-surface-900/40"
                            />
                          ) : (
                            <Car className="w-8 h-8 text-brand-500 shrink-0" />
                          )}
                          <div className="flex flex-col items-end min-w-0">
                            <span className="font-bold text-slate-200 truncate text-[10px] max-w-[90px] text-right">
                              {info.vehicleName}
                            </span>
                            <span className="bg-brand-500/10 text-brand-400 font-mono text-[9px] px-1.5 py-0.5 rounded-[2px] border border-brand-500/20 font-bold mt-0.5">
                              {info.plateNumber}
                            </span>
                          </div>
                        </div>
                        {/* Driver details */}
                        <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-surface-600/30 pt-1.5">
                          <div className="flex items-center gap-1 truncate max-w-[120px]">
                            <User className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span className="truncate">{info.driverName || 'No Driver Info'}</span>
                          </div>
                          <span
                            className={`font-mono font-bold flex items-center gap-0.5 text-[10px] ${isReserved ? 'text-amber-500' : 'text-red-500 animate-pulse'}`}
                          >
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            {timeDisplay}
                          </span>
                        </div>
                      </div>
                    ) : (
                      /* Vacant info */
                      <div className="w-full flex-1 flex flex-col justify-end mt-4">
                        <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
                          <span>Status:</span>
                          <span
                            className={`font-bold uppercase tracking-wider ${slot.status === SlotStatus.OUT_OF_SERVICE ? 'text-red-405' : 'text-brand-500'}`}
                          >
                            {slot.status === SlotStatus.OUT_OF_SERVICE ? 'BLOCKED' : 'VACANT'}
                          </span>
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Selected Slot Side Inspector */}
      <div className="lg:col-span-1">
        {selectedSlot ? (
          <div className="card h-fit sticky top-24 space-y-6 animate-fade-in border border-surface-600">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-surface-600/50 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2 font-headline">
                  <span>Slot {selectedSlot.label}</span>
                </h3>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">ID: {selectedSlot.id}</p>
              </div>
              <button
                onClick={() => setSelectedSlot(null)}
                className="w-7 h-7 rounded-[4px] hover:bg-surface-700 flex items-center justify-center text-slate-550 hover:text-slate-355 transition duration-150"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Live Camera Stream or Vehicle Info Block */}
            {selectedSlot.status === SlotStatus.OCCUPIED ||
            selectedSlot.status === SlotStatus.RESERVED ? (
              (() => {
                const info = getOccupantInfo(selectedSlot.id);
                const minutesRemaining =
                  timeLeftMap[selectedSlot.id] !== undefined
                    ? timeLeftMap[selectedSlot.id]
                    : parseTimeToMinutes(info.timeLeft);
                const timeDisplay = formatMinutesToTime(minutesRemaining);
                return (
                  <div className="space-y-5">
                    {/* Vehicle Card with 3D image */}
                    <div className="border border-surface-600 rounded-[8px] bg-surface-700/50 overflow-hidden relative">
                      {/* Vehicle image hero */}
                      {getVehicleImage(info.vehicleName) ? (
                        <div className="relative w-full h-36 bg-gradient-to-b from-surface-800 to-surface-700 flex items-center justify-center overflow-hidden">
                          <img
                            src={getVehicleImage(info.vehicleName)!}
                            alt={info.vehicleName}
                            className="w-full h-full object-contain p-2 drop-shadow-lg"
                          />
                          {/* Status ribbon */}
                          <div
                            className={`absolute top-2 left-2 flex items-center gap-1.5 text-[9px] font-bold uppercase font-mono px-2 py-0.5 rounded-[4px] border ${
                              selectedSlot?.status === SlotStatus.RESERVED
                                ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                                : 'bg-red-500/20 text-red-400 border-red-500/30'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                                selectedSlot?.status === SlotStatus.RESERVED
                                  ? 'bg-amber-500'
                                  : 'bg-red-500'
                              }`}
                            />
                            {selectedSlot?.status === SlotStatus.RESERVED ? 'Reserved' : 'Occupied'}
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-24 flex items-center justify-center bg-surface-800">
                          <Car className="w-12 h-12 text-brand-500" />
                        </div>
                      )}
                      {/* Vehicle name & plate below image */}
                      <div className="p-3 text-center border-t border-surface-600/50">
                        <h4 className="text-sm font-bold text-slate-200">{info.vehicleName}</h4>
                        <p className="text-base font-bold font-mono text-brand-400 tracking-widest mt-1 px-3 py-1 rounded-[4px] bg-brand-500/10 border border-brand-500/20 inline-block">
                          {info.plateNumber}
                        </p>
                      </div>
                    </div>

                    {/* Time & Payment row */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-[8px] border border-surface-600 bg-surface-900/30 text-center">
                        <p className="text-[9px] text-slate-500 uppercase font-mono tracking-wider">
                          TIME REMAINING
                        </p>
                        <p className="font-bold text-slate-200 mt-1 flex items-center justify-center gap-1 font-mono text-sm">
                          <Clock className="w-4 h-4 text-brand-500 animate-pulse" /> {timeDisplay}
                        </p>
                      </div>
                      <div className="p-3 rounded-[8px] border border-surface-600 bg-surface-900/30 text-center">
                        <p className="text-[9px] text-slate-500 uppercase font-mono tracking-wider">
                          AMOUNT PAID
                        </p>
                        <p className="font-bold text-slate-200 mt-1 font-mono text-sm">
                          {info.amount}
                        </p>
                      </div>
                    </div>

                    {/* Driver details */}
                    <div className="space-y-2.5">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">
                        Driver Information
                      </p>
                      <div className="p-3.5 rounded-[8px] bg-surface-900/40 border border-surface-600/50 text-xs space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] flex items-center gap-1.5">
                            <User className="w-4 h-4 text-slate-400" /> Driver Name
                          </span>
                          <span className="font-bold text-slate-200">{info.driverName}</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-surface-600/40 pt-2 flex-wrap">
                          <span className="text-slate-500 font-semibold uppercase tracking-wider text-[9px] flex items-center gap-1.5">
                            <Smartphone className="w-4 h-4 text-slate-400" /> Phone Contact
                          </span>
                          <span className="font-bold text-slate-200 font-mono">
                            {info.driverPhone}
                          </span>
                        </div>
                        <div className="flex justify-between items-center border-t border-surface-600/40 pt-2 flex-wrap">
                          <span className="text-slate-500 font-semibold uppercase tracking-wider text-[9px]">
                            Booking ID
                          </span>
                          <span className="font-mono text-slate-350">{info.bookingRef}</span>
                        </div>
                      </div>
                    </div>

                    {/* Active Services Checklist */}
                    <div className="space-y-2.5">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">
                        Active Verification Services
                      </p>
                      <div className="space-y-2">
                        {info.services.map((srv, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-xs py-1 border-b border-surface-600/30 last:border-0 pb-1"
                          >
                            <span className="text-slate-400 font-medium">{srv.name}</span>
                            <div className="flex items-center gap-1.5">
                              {srv.done ? (
                                <>
                                  <span className="text-[9px] font-bold text-brand-500 uppercase font-mono">
                                    SYNCED
                                  </span>
                                  <Check className="w-4 h-4 text-brand-500" />
                                </>
                              ) : (
                                <>
                                  <span className="text-[9px] font-bold text-amber-505 uppercase font-mono">
                                    PENDING
                                  </span>
                                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              /* Vacant details */
              <div className="space-y-4">
                <div className="border border-surface-600 border-dashed p-6 rounded-[8px] text-center bg-surface-900/10">
                  <Camera className="w-12 h-12 text-slate-600 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-400">Slot is Vacant</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    No vehicle occupies this bay currently.
                  </p>
                </div>

                {/* Meta Attributes list */}
                <div className="space-y-3 p-3.5 rounded-[8px] bg-surface-900/40 border border-surface-600/50 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 font-semibold uppercase tracking-wider text-[9px]">
                      Location Zone
                    </span>
                    <span className="font-bold text-slate-355 font-mono">
                      {selectedSlot.zone || 'General'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-t border-surface-600/40 pt-2.5">
                    <span className="text-slate-500 font-semibold uppercase tracking-wider text-[9px]">
                      Floor Level
                    </span>
                    <span className="font-bold text-slate-355 font-mono">
                      Level {selectedSlot.floor ?? 1}
                    </span>
                  </div>
                </div>
              </div>
            )}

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
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-[4px] bg-surface-700 hover:bg-brand-500/10 hover:text-brand-500 text-xs font-semibold border border-surface-600 hover:border-brand-500/30 transition-all duration-150 cursor-pointer active:scale-95 text-slate-300"
                >
                  <CheckCircle className="w-6 h-6 text-slate-400 hover:text-brand-500 transition-colors" />
                  <span>Available</span>
                </button>
                <button
                  onClick={() => {
                    onManualOverride(selectedSlot.id, SlotStatus.OCCUPIED);
                    setSelectedSlot({ ...selectedSlot, status: SlotStatus.OCCUPIED });
                  }}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-[4px] bg-surface-700 hover:bg-red-500/10 hover:text-red-500 text-xs font-semibold border border-surface-600 hover:border-red-500/30 transition-all duration-150 cursor-pointer active:scale-95 text-slate-300"
                >
                  <Ban className="w-6 h-6 text-slate-400 hover:text-red-500 transition-colors" />
                  <span>Occupied</span>
                </button>
                <button
                  onClick={() => {
                    onManualOverride(selectedSlot.id, SlotStatus.RESERVED);
                    setSelectedSlot({ ...selectedSlot, status: SlotStatus.RESERVED });
                  }}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-[4px] bg-surface-700 hover:bg-amber-500/10 hover:text-amber-500 text-xs font-semibold border border-surface-600 hover:border-amber-500/30 transition-all duration-150 cursor-pointer active:scale-95 text-slate-300"
                >
                  <Hourglass className="w-6 h-6 text-slate-400 hover:text-amber-500 transition-colors" />
                  <span>Reserved</span>
                </button>
                <button
                  onClick={() => {
                    onManualOverride(selectedSlot.id, SlotStatus.OUT_OF_SERVICE);
                    setSelectedSlot({ ...selectedSlot, status: SlotStatus.OUT_OF_SERVICE });
                  }}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-[4px] bg-surface-700 hover:bg-slate-650 hover:text-slate-100 text-xs font-semibold border border-surface-600 hover:border-slate-500/40 transition-all duration-150 cursor-pointer active:scale-95 text-slate-300"
                >
                  <AlertTriangle className="w-6 h-6 text-slate-400 hover:text-slate-250 transition-colors" />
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
