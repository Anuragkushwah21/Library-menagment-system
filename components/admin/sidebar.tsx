// components/admin/sidebar.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  Armchair,
  CreditCard,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'All Students', href: '/admin/students', icon: Users },
  { label: 'Memberships', href: '/admin/memberships', icon: CreditCard },
  { label: 'Add Student', href: '/admin/add-student', icon: Users },
  { label: 'Seats', href: '/admin/seats', icon: Armchair },
  { label: 'Books Issue', href: '/admin/books', icon: BookOpen },
];

interface SidebarProps {
  isOpen: boolean;      // mobile ke liye
  onClose?: () => void; // mobile: overlay / link / X pe call
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        // base styles: desktop column, full height
        'bg-slate-900 text-white flex flex-col border-r border-slate-700 h-screen w-64',
        // desktop: normal static sidebar
        'hidden md:flex',
        // mobile: overlay sidebar (fixed + slide)
        'md:relative md:translate-x-0',
        isOpen && 'fixed inset-y-0 left-0 z-40 flex translate-x-0 md:relative',
        !isOpen && 'md:flex', // md+ hamesha flex, mobile pe isOpen=false to hidden
      )}
    >
      {/* Header + close button (mobile me dikhayenge) */}
      <div className="flex items-center justify-between p-6 border-b border-slate-700">
        <div>
          <h1 className="text-xl font-bold">Library Mgmt</h1>
          <p className="text-xs text-slate-400">Admin Dashboard</p>
        </div>
        <button
          className="md:hidden p-1 rounded hover:bg-slate-800"
          onClick={onClose}
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            pathname === item.href ||
            pathname.startsWith(item.href + '/');

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors',
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              )}
              onClick={onClose} // mobile: link click pe close
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <p className="text-xs text-slate-400">Admin Dashboard v1.0</p>
      </div>
    </aside>
  );
}