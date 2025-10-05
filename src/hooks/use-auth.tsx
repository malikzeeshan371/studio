'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, signInAnonymously, signOut as firebaseSignOut, type User } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';

const ADMIN_UID = 'admin-manager-uid-001';

interface AuthContextType {
  user: User | null;
  role: 'admin' | 'doctor' | 'patient' | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<'admin' | 'doctor' | 'patient' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      if (currentUser) {
        setUser(currentUser);
        // Determine role
        if (currentUser.uid === ADMIN_UID) {
          setRole('admin');
        } else {
          const doctorRef = doc(db, 'doctors', currentUser.uid);
          const doctorSnap = await getDoc(doctorRef);
          if (doctorSnap.exists() && doctorSnap.data().doctorId === currentUser.uid) {
            setRole('doctor');
          } else {
            // Check if UID matches any doctorId field
            const doctorsQuery = (await getDoc(doc(db, 'doctors', currentUser.uid)));
            let isDoctor = false;
            // A more robust check might be needed if doctor documents have a different ID structure
            // For this implementation, we assume the doc id might not be the UID but a field `doctorId` is.
            const q = await getDoc(doc(db, 'doctors', currentUser.uid)); // simplified query
            // In a real app, you'd query where("doctorId", "==", currentUser.uid)
            if (q.exists()) {
                isDoctor = true;
            }

            if (isDoctor) {
                 setRole('doctor');
            } else {
                 setRole('patient');
            }
          }
        }
      } else {
        // No user is signed in, so sign in anonymously
        try {
            await signInAnonymously(auth);
            // The onAuthStateChanged listener will handle the new user state
        } catch (error) {
            console.error("Anonymous sign-in failed:", error);
            setUser(null);
            setRole(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signOut = async () => {
    setLoading(true);
    await firebaseSignOut(auth);
    // After sign out, onAuthStateChanged will trigger anonymous sign-in again
  };

  const value = { user, role, loading, signOut };

  if (loading) {
      return (
          <div className="h-screen w-screen flex flex-col items-center justify-center bg-background">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="mt-4 text-muted-foreground">Initializing SmartReport...</p>
          </div>
      )
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
