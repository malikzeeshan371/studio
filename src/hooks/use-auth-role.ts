'use client';

import { useState, useEffect } from 'react';
import type { User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { FirestorePermissionError, errorEmitter } from '@/firebase';

const ADMIN_UID = 'admin-manager-uid-001';

type Role = 'admin' | 'doctor' | 'patient' | null;

export function useAuthRole(user: User | null) {
  const [role, setRole] = useState<Role>(null);
  const [isRoleLoading, setRoleLoading] = useState(true);
  const firestore = useFirestore();

  useEffect(() => {
    async function determineRole() {
      if (!user) {
        setRole(null);
        setRoleLoading(false);
        return;
      }

      setRoleLoading(true);

      if (user.uid === ADMIN_UID) {
        setRole('admin');
        setRoleLoading(false);
        return;
      }
      
      // If user is anonymous, they can only be a patient
      if (user.isAnonymous) {
        setRole('patient');
        setRoleLoading(false);
        return;
      }

      const doctorRef = doc(firestore, 'doctors', user.uid);
      try {
        const doctorSnap = await getDoc(doctorRef);
        if (doctorSnap.exists()) {
          setRole('doctor');
        } else {
          setRole('patient');
        }
      } catch (error: any) {
        if (error.code === 'permission-denied') {
          const contextualError = new FirestorePermissionError({
            operation: 'get',
            path: doctorRef.path,
          });
          errorEmitter.emit('permission-error', contextualError);
        }
        console.error("Error checking doctor status:", error);
        setRole('patient'); // Default to patient on error
      } finally {
        setRoleLoading(false);
      }
    }

    determineRole();
  }, [user, firestore]);

  return { role, isRoleLoading };
}
