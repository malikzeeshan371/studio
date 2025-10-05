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
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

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
                        path: doctorRef.path
                    });
                    errorEmitter.emit('permission-error', contextualError);
                }
                console.error("Error checking doctor status:", error);
                setRole('patient'); // Default to patient on error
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
