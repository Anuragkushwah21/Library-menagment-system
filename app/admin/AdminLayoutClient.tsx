// app/admin/AdminLayoutClient.tsx
'use client';

import { useState } from 'react';
import { Sidebar } from '@/components/admin/sidebar';
import { TopNav } from '@/components/admin/top-nav';
import { Menu } from 'lucide-react';

export function AdminLayoutClient({
  children,
  user,
}: {
  children: React.ReactNode;
  user: any;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar desktop + mobile (mobile me isOpen pe show) */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* TopNav row with hamburger only on mobile */}
        <div className="flex items-center justify-between border-b px-4 py-3">
          <button
            className="md:hidden p-1 rounded hover:bg-accent"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1 flex justify-center md:justify-start">
            <span className="text-base md:text-lg font-semibold">
              Library Admin
            </span>
          </div>
          <div className="hidden md:block">
            <TopNav user={user} />
          </div>
        </div>

        {/* Mobile TopNav niche (agar chaho to) */}
        <div className="md:hidden border-b px-4 py-2">
          <TopNav user={user} />
        </div>

        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}