'use client';

import { useUser } from '@/firebase';
import { useAuthRole } from '@/hooks/use-auth-role';
import PatientDashboard from '@/components/patient-dashboard';
import DoctorDashboard from '@/components/doctor-dashboard';
import AdminDashboard from '@/components/admin-dashboard';
import { MainLayout } from '@/components/main-layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2 } from 'lucide-react';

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

function LoadingScreen() {
    return (
        <div className="h-screen w-screen flex flex-col items-center justify-center bg-background">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-muted-foreground">Initializing SmartReport...</p>
        </div>
    )
}

export default function Home() {
  const { user, isUserLoading } = useUser();
  const { role, isRoleLoading } = useAuthRole(user);

  const renderContent = () => {
    if (isUserLoading || isRoleLoading || !user) {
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
         // This can be a landing page or a default dashboard for signed-in users without a specific role yet.
        return <PatientDashboard patientId={user.uid} />;
    }
  };

  if (isUserLoading || isRoleLoading) {
    return <LoadingScreen />;
  }

  return <MainLayout user={user} role={role}>{renderContent()}</MainLayout>;
}
