// app/admin/layout.tsx
// import { auth } from '@/auth';
import { getServerSession } from "next-auth/next";
import { redirect } from 'next/navigation';
import { AdminLayoutClient } from './AdminLayoutClient';

export const metadata = {
  title: 'Admin Dashboard - Library Management',
  description: 'Library management system admin dashboard',
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession();

  if (!session) {
    redirect('/login');
  }
  return (
    <AdminLayoutClient user={session.user}>
      {children}
    </AdminLayoutClient>
  );
}