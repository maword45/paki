'use client';

import React, { useState } from 'react';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { useWebSocket } from '../hooks/useWebSocket';
import { WsSlotUpdate } from '@paki/shared-types';
import LoginPage from './login/page';
import './globals.css';

function MainLayoutContent({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Connect to global socket messages (e.g. for notifications or general sync)
  const { connected } = useWebSocket(undefined);

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-mono text-slate-400">Loading operator console...</p>
        </div>
      </div>
    );
  }

  // Auth Guard
  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-surface-900 text-slate-100 flex overflow-x-hidden">
      {/* Mobile Sidebar Backdrop Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Nav */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Panel Content */}
      <div className="flex-1 pl-4 pr-4 md:pl-[288px] flex flex-col min-h-screen w-full min-w-0">
        {/* Header toolbar */}
        <Header wsConnected={connected} onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />

        {/* Dynamic Route Pages */}
        <main className="flex-1 py-6 pt-24 overflow-y-auto w-full">{children}</main>
      </div>
    </div>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="light">
      <head>
        <title>Paki Smart Parking Operator Portal</title>
        <meta
          name="description"
          content="Tanzanian Smart Parking Platform Monorepo Operator Console"
        />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className="bg-surface-900 text-slate-100 font-sans antialiased">
        <AuthProvider>
          <MainLayoutContent>{children}</MainLayoutContent>
        </AuthProvider>
      </body>
    </html>
  );
}
