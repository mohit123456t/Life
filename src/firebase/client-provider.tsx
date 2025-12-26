
'use client';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';
import { ReactNode, useMemo } from 'react';

export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  const firebaseApp = useMemo(() => {
    return initializeFirebase();
  }, []);
  return <FirebaseProvider {...firebaseApp}>{children}</FirebaseProvider>;
}
