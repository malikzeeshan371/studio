'use client';

import AdminDashboard from '@/components/admin-dashboard';
import { MainLayout } from '@/components/main-layout';

export default function Home() {
  // Directly render the AdminDashboard within the MainLayout, bypassing all authentication.
  return (
    <MainLayout user={null} role="admin">
      <AdminDashboard />
    </MainLayout>
  );
}
