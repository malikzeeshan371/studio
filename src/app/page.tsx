'use client';

import React, { useState, useEffect } from 'react';
import AdminDashboard from '@/components/admin-dashboard';
import DoctorDashboard from '@/components/doctor-dashboard';
import PatientDashboard from '@/components/patient-dashboard';
import { MainLayout } from '@/components/main-layout';
import Login from '@/components/login';
import { useUser } from '@/firebase/provider';
import type { Doctor } from '@/lib/types';
import { MOCK_USERS } from '@/lib/mock-data';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const [sessionUser, setSessionUser] = useState<any>(null); // Can be Firebase user, hardcoded doctor, or anonymous patient
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    // Check for session storage on initial load
    const storedSession = sessionStorage.getItem('userSession');
    if (storedSession) {
      const session = JSON.parse(storedSession);
      setSessionUser(session.user);
      setRole(session.role);
      return;
    }

    // Default to patient if no session and not loading Firebase user
    if (!isUserLoading && !user) {
        const patientSession = { type: 'patient', uid: `patient-${Date.now()}` };
        setSessionUser(patientSession);
        setRole('patient');
        sessionStorage.setItem('userSession', JSON.stringify({ user: patientSession, role: 'patient' }));
    }
  }, [isUserLoading, user]);

  useEffect(() => {
    // Firebase user takes precedence for admin role
    if (user && user.email === MOCK_USERS.admin.email) {
      const adminSession = { type: 'admin', ...user };
      setSessionUser(adminSession);
      setRole('admin');
      sessionStorage.setItem('userSession', JSON.stringify({ user: adminSession, role: 'admin' }));
    }
  }, [user]);


  const handleLogin = (doctor: Doctor) => {
    const doctorSession = { type: 'doctor', ...doctor };
    setSessionUser(doctorSession);
    setRole('doctor');
    sessionStorage.setItem('userSession', JSON.stringify({ user: doctorSession, role: 'doctor' }));
  };

  const handleLogout = () => {
    setSessionUser(null);
    setRole(null);
    sessionStorage.removeItem('userSession');
    // For simplicity, we'll just reload to restart the session logic
    window.location.reload();
  };

  const renderContent = () => {
    switch (role) {
      case 'admin':
        return <AdminDashboard />;
      case 'doctor':
        return <DoctorDashboard doctorId={sessionUser.doctorId} />;
      case 'patient':
        return <PatientDashboard patientId={sessionUser.uid} />;
      default:
        // Show login page if no role is determined yet, but not if it's just loading
        return !isUserLoading ? <Login onDoctorLogin={handleLogin} /> : null;
    }
  };

  if (isUserLoading || !role) {
    return (
       <div className="flex items-center justify-center min-h-screen">
         <div className="flex flex-col items-center gap-4">
           <Loader2 className="h-8 w-8 animate-spin" />
           <div className="text-lg text-muted-foreground">Loading SmartReport...</div>
         </div>
       </div>
    );
  }

  return (
    <MainLayout user={sessionUser} role={role} onLogout={handleLogout}>
      {renderContent()}
    </MainLayout>
  );
}
