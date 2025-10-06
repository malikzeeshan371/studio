'use client';

import { useState, useEffect } from 'react';
import type { User } from 'firebase/auth';
import { doc, getDoc, collection } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { FirestorePermissionError, errorEmitter } from '@/firebase';
import { MOCK_USERS } from '@/lib/mock-data';

const ADMIN_EMAIL = MOCK_USERS.admin.email;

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

      // Check for admin role by email, as UID can change.
      if (user.email === ADMIN_EMAIL) {
        setRole('admin');
        setRoleLoading(false);
        return;
      }
      
      const doctorsRef = collection(firestore, 'doctors');
      const doctorRef = doc(doctorsRef, user.uid);
      
      try {
        // This is a simplified check. In a real app, you'd query where("doctorId", "==", user.uid)
        // For this mock setup, we assume the user.uid might be the doc id for a doctor.
        // A more robust way is needed if UIDs don't map to doc IDs.
        const doctorSnap = await getDoc(doc(firestore, 'doctors', user.uid));
        
        if (user.uid === MOCK_USERS.doctor.uid) {
           setRole('doctor');
        } else if (user.uid === MOCK_USERS.patient.uid) {
           setRole('patient');
        } else {
            // Default to patient if not the admin or a known doctor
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
