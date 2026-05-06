'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { auth, db } from '@/lib/firebase';
import { 
  onAuthStateChanged, 
  signInAnonymously, 
  GoogleAuthProvider, 
  signInWithPopup, 
  User,
  signOut
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInGuest: () => Promise<void>;
  signInGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // Ensure user document exists for base progression
        const userRef = doc(db, 'users', currentUser.uid);
        try {
          const docSnap = await getDoc(userRef);
          if (!docSnap.exists()) {
             await setDoc(userRef, {
               uid: currentUser.uid,
               level: 1,
               xp: 0,
               createdAt: serverTimestamp(),
               lastLoginTime: serverTimestamp()
             }, { merge: true });
          } else {
             await setDoc(userRef, {
               lastLoginTime: serverTimestamp()
             }, { merge: true });
          }
        } catch (error) {
           console.warn("Firestore sync rejected (likely unauthorized/mock configuration). Running locally:", error);
        }
      }
      setUser(currentUser);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signInGuest = async () => {
    try { 
       await signInAnonymously(auth); 
    } catch (e) { 
       console.warn("Firebase Auth failed or no valid API key. Falling back to local sandbox session.", e);
       setUser({ uid: `guest-${Date.now()}`, isAnonymous: true } as unknown as User);
    }
  };

  const signInGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (e) { 
       console.warn("Firebase Auth failed or no valid API key. Falling back to local sandbox session.", e);
       setUser({ uid: `tester-${Date.now()}`, displayName: 'Local Tester', isAnonymous: false } as unknown as User);
    }
  };

  const logout = async () => {
    try { await signOut(auth); } catch (e) { console.error(e); }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInGuest, signInGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
