
'use client';

import {
  FirebaseApp,
  getApp,
} from 'firebase/app';
import { Auth, getAuth, User } from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

export const FirebaseContext = createContext<{
  app: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
} | null>(null);

export function FirebaseProvider({
  children,
  app,
  auth,
  firestore,
}: {
  children: ReactNode;
  app: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
}) {
  return (
    <FirebaseContext.Provider value={{ app, auth, firestore }}>
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const firebase = useContext(FirebaseContext);
  if (!firebase) {
    throw new Error(
      'useFirebase must be used within a FirebaseProvider.'
    );
  }
  return firebase;
}

export function useFirebaseApp() {
  return useFirebase().app;
}

export function useAuth() {
  return useFirebase().auth;
}

export function useFirestore() {
  return useFirebase().firestore;
}

export function useUser() {
  const { auth } = useFirebase();
  const [user, setUser] = useState<User | null>(auth.currentUser);

  useEffect(() => {
    return auth.onAuthStateChanged((user) => {
      setUser(user);
    });
  }, [auth]);

  return user;
}
