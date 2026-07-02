import { Lot, Slot, Reservation, Payment, User } from '@paki/shared-types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

async function fetcher<T>(path: string, options?: RequestInit): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('paki_token') : null;
  const headers = new Headers({
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...Object.fromEntries(headers.entries()),
      ...options?.headers,
    },
  });

  if (!res.ok) {
    throw new Error(`API error: ${res.status} ${res.statusText}`);
  }

  const json = await res.json();
  return json.data as T;
}

// ─── Mock Data generators for fallback ───────────────────────────────────────

const mockLots: Lot[] = [
  {
    id: 'lot-dar-free-market',
    tenantId: 'tenant-1',
    name: 'Dar Free Market Parking',
    address: 'Oysterbay, Ali Hassan Mwinyi Rd, Dar es Salaam',
    location: { lat: -6.7925, lng: 39.2736 },
    totalSlots: 60,
    availableSlots: 42,
    hourlyRate: 2000,
    currency: 'TZS',
    timezone: 'Africa/Dar_es_Salaam',
    isActive: true,
    createdAt: new Date('2026-01-10T08:00:00Z'),
    updatedAt: new Date('2026-05-22T12:00:00Z'),
  },
  {
    id: 'lot-mlimani-city',
    tenantId: 'tenant-1',
    name: 'Mlimani City Mall North Lot',
    address: 'Sam Nujoma Rd, Dar es Salaam',
    location: { lat: -6.7712, lng: 39.2244 },
    totalSlots: 150,
    availableSlots: 78,
    hourlyRate: 1500,
    currency: 'TZS',
    timezone: 'Africa/Dar_es_Salaam',
    isActive: true,
    createdAt: new Date('2026-02-15T09:00:00Z'),
    updatedAt: new Date('2026-05-22T12:00:00Z'),
  },
  {
    id: 'lot-kariakoo-market',
    tenantId: 'tenant-1',
    name: 'Kariakoo Market Smart Parking',
    address: 'Mkunguni St, Kariakoo, Dar es Salaam',
    location: { lat: -6.8202, lng: 39.2761 },
    totalSlots: 40,
    availableSlots: 5,
    hourlyRate: 3000,
    currency: 'TZS',
    timezone: 'Africa/Dar_es_Salaam',
    isActive: true,
    createdAt: new Date('2026-03-20T07:00:00Z'),
    updatedAt: new Date('2026-05-22T12:00:00Z'),
  },
];

// Generate 20 slots for a lot
export function generateMockSlots(lotId: string): Slot[] {
  const slots: Slot[] = [];
  const total = lotId === 'lot-kariakoo-market' ? 12 : 24;
  for (let i = 1; i <= total; i++) {
    const isOccupied = i % 4 === 0;
    const isReserved = i % 5 === 0 && !isOccupied;

    // Status
    const status = isOccupied ? 'OCCUPIED' : isReserved ? 'RESERVED' : 'AVAILABLE';

    // Simple pseudo-polygon around Dar coordinates
    const offsetLat = (i % 6) * 0.0001;
    const offsetLng = Math.floor(i / 6) * 0.00015;
    const baseLat =
      lotId === 'lot-mlimani-city' ? -6.7712 : lotId === 'lot-kariakoo-market' ? -6.8202 : -6.7925;
    const baseLng =
      lotId === 'lot-mlimani-city' ? 39.2244 : lotId === 'lot-kariakoo-market' ? 39.2761 : 39.2736;

    slots.push({
      id: `${lotId}-slot-${i}`,
      lotId,
      label: `A-${String(i).padStart(2, '0')}`,
      status: status as any,
      polygon: {
        points: [
          { lat: baseLat + offsetLat, lng: baseLng + offsetLng },
          { lat: baseLat + offsetLat + 0.00008, lng: baseLng + offsetLng },
          { lat: baseLat + offsetLat + 0.00008, lng: baseLng + offsetLng + 0.00012 },
          { lat: baseLat + offsetLat, lng: baseLng + offsetLng + 0.00012 },
        ],
      },
      cameraId: i % 10 === 0 ? undefined : `cam-${lotId}-${Math.ceil(i / 10)}`,
      floor: 1,
      zone: i <= 10 ? 'Zone A' : 'Zone B',
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
  return slots;
}

const mockReservations: Reservation[] = [
  {
    id: 'res-001',
    slotId: 'lot-dar-free-market-slot-4',
    userId: 'user-driver-1',
    lotId: 'lot-dar-free-market',
    vehicleId: 'veh-1',
    status: 'ACTIVE' as any,
    startAt: new Date(Date.now() - 45 * 60000),
    endAt: new Date(Date.now() + 15 * 60000),
    qrCode: 'QR-RES-001-XYZ',
    totalAmount: 2000,
    currency: 'TZS',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'res-002',
    slotId: 'lot-dar-free-market-slot-5',
    userId: 'user-driver-2',
    lotId: 'lot-dar-free-market',
    vehicleId: 'veh-2',
    status: 'COMPLETED' as any,
    startAt: new Date(Date.now() - 120 * 60000),
    endAt: new Date(Date.now() - 60 * 60000),
    qrCode: 'QR-RES-002-ABC',
    totalAmount: 4000,
    currency: 'TZS',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const mockPayments: Payment[] = [
  {
    id: 'pay-001',
    reservationId: 'res-001',
    userId: 'user-driver-1',
    amount: 2000,
    currency: 'TZS',
    provider: 'SELCOM' as any,
    status: 'CONFIRMED' as any,
    providerRef: 'SEL-REF-99831A',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'pay-002',
    reservationId: 'res-002',
    userId: 'user-driver-2',
    amount: 4000,
    currency: 'TZS',
    provider: 'PESAPAL' as any,
    status: 'CONFIRMED' as any,
    providerRef: 'PES-REF-109282',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const mockStaff: User[] = [
  {
    id: 'staff-1',
    email: 'admin@paki.co.tz',
    phone: '+255711223344',
    firstName: 'Baraka',
    lastName: 'Khalfan',
    role: 'SUPER_ADMIN' as any,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'staff-2',
    email: 'attendant.sam@paki.co.tz',
    phone: '+255755667788',
    firstName: 'Samwel',
    lastName: 'Mrema',
    role: 'ATTENDANT' as any,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'staff-3',
    email: 'operator.juma@paki.co.tz',
    phone: '+255788990011',
    firstName: 'Juma',
    lastName: 'Mwinyi',
    role: 'OPERATOR' as any,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

// ─── API Methods ─────────────────────────────────────────────────────────────

export const api = {
  lots: {
    list: async (): Promise<Lot[]> => {
      try {
        return await fetcher<Lot[]>('/lots');
      } catch {
        return mockLots;
      }
    },
    get: async (id: string): Promise<Lot> => {
      try {
        return await fetcher<Lot>(`/lots/${id}`);
      } catch {
        return mockLots.find((l) => l.id === id) || mockLots[0];
      }
    },
  },

  slots: {
    listForLot: async (lotId: string): Promise<Slot[]> => {
      try {
        return await fetcher<Slot[]>(`/lots/${lotId}/slots`);
      } catch {
        return generateMockSlots(lotId);
      }
    },
  },

  reservations: {
    list: async (): Promise<Reservation[]> => {
      try {
        return await fetcher<Reservation[]>('/reservations');
      } catch {
        return mockReservations;
      }
    },
  },

  payments: {
    list: async (): Promise<Payment[]> => {
      try {
        return await fetcher<Payment[]>('/payments');
      } catch {
        return mockPayments;
      }
    },
  },

  staff: {
    list: async (): Promise<User[]> => {
      try {
        return await fetcher<User[]>('/staff');
      } catch {
        return mockStaff;
      }
    },
  },
};
