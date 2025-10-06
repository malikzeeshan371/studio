'use client';

import { useUser, useAuth } from '@/firebase';
import { useAuthRole } from '@/hooks/use-auth-role';
import PatientDashboard from '@/components/patient-dashboard';
import DoctorDashboard from '@/components/doctor-dashboard';
import AdminDashboard from '@/components/admin-dashboard';
import { MainLayout } from '@/components/main-layout';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2 } from 'lucide-react';
import { MOCK_USERS } from '@/lib/mock-data';
import { useEffect, useRef, useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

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
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const { role, isRoleLoading } = useAuthRole(user);
  const [isLoading, setIsLoading] = useState(true);
  const authAttempted = useRef(false);

  useEffect(() => {
    const initialAuth = async () => {
      if (auth && !user && !isUserLoading && !authAttempted.current) {
        authAttempted.current = true;
        try {
            await signInWithEmailAndPassword(auth, MOCK_USERS.admin.email, MOCK_USERS.admin.password);
        } catch (error: any) {
            if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
                try {
                    await createUserWithEmailAndPassword(auth, MOCK_USERS.admin.email, MOCK_USERS.admin.password);
                } catch (creationError) {
                    console.error("Failed to create admin user:", creationError);
                }
            } else {
                console.error("Failed to sign in admin:", error);
            }
        }
      }
    };
    initialAuth();
  }, [auth, user, isUserLoading]);

  useEffect(() => {
    if (!isUserLoading && !isRoleLoading) {
      setIsLoading(false);
    }
  }, [isUserLoading, isRoleLoading]);


  const renderContent = () => {
    if (!user) {
      return <DashboardSkeleton />;
    }

    switch (role) {
      case 'admin':
        return <AdminDashboard />;
      case 'doctor':
        return <DoctorDashboard doctorId={user.uid} />;
      case 'patient':
        return <PatientDashboard patientId={MOCK_USERS.patient.uid} />;
      default:
        // This can be a landing page or a default dashboard for signed-in users without a specific role yet.
        return <PatientDashboard patientId={MOCK_USERS.patient.uid} />;
    }
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  return <MainLayout user={user} role={role}>{renderContent()}</MainLayout>;
}
