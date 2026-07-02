'use client';

import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { WsSlotUpdate, SlotStatus } from '@paki/shared-types';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:3000';

export function useWebSocket(lotId?: string, onSlotUpdate?: (data: WsSlotUpdate) => void) {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    // Attempt real connection
    const socket = io(WS_URL, {
      transports: ['websocket'],
      autoConnect: true,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      if (lotId) {
        socket.emit('subscribe:lot', { lotId });
      }
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('slot.updated', (data: WsSlotUpdate) => {
      if (!lotId || data.lotId === lotId) {
        if (onSlotUpdate) {
          onSlotUpdate(data);
        }
      }
    });

    // ─── Local Mock Simulation (for local UI presentation) ────────────────────
    // If the socket isn't connected, we will simulate random vehicles arriving/departing
    // in our parking lots to show off the real-time layout.
    const interval = setInterval(() => {
      if (!connected && lotId && onSlotUpdate) {
        // Randomly select a slot index (1 to 24)
        const total = lotId === 'lot-kariakoo-market' ? 12 : 24;
        const randomSlotIndex = Math.floor(Math.random() * total) + 1;
        const statuses: SlotStatus[] = [
          SlotStatus.AVAILABLE,
          SlotStatus.OCCUPIED,
          SlotStatus.RESERVED,
        ];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];

        onSlotUpdate({
          event: 'slot.updated',
          lotId,
          slotId: `${lotId}-slot-${randomSlotIndex}`,
          status: randomStatus,
          availableCount: Math.max(0, 10 + Math.floor(Math.random() * 15)),
          timestamp: new Date().toISOString(),
        });
      }
    }, 4000);

    return () => {
      socket.disconnect();
      clearInterval(interval);
    };
  }, [lotId, connected, onSlotUpdate]);

  return { connected };
}
