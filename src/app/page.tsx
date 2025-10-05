'use client';

import { useAuth } from '@/hooks/use-auth';
import PatientDashboard from '@/components/patient-dashboard';
import DoctorDashboard from '@/components/doctor-dashboard';
import AdminDashboard from '@/components/admin-dashboard';
import { MainLayout } from '@/components/main-layout';
import { Skeleton } from '@/components/ui/skeleton';

function DashboardSkeleton() {
  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <Skeleton className="h-10 w-1/3" />
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    </div>
  );
}

export default function Home() {
  const { user, role, loading } = useAuth();

  const renderContent = () => {
    if (loading || !user) {
      return <DashboardSkeleton />;
    }

    switch (role) {
      case 'admin':
        return <AdminDashboard />;
      case 'doctor':
        return <DoctorDashboard doctorId={user.uid} />;
      case 'patient':
        return <PatientDashboard patientId={user.uid} />;
      default:
        return <DashboardSkeleton />;
    }
  };

  return <MainLayout user={user} role={role}>{renderContent()}</MainLayout>;
}
