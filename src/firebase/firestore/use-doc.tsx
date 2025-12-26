
'use client';

import {
  DocumentData,
  DocumentReference,
  DocumentSnapshot,
  FirestoreError,
  onSnapshot,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useFirestore } from '../provider';

export type UseDocOptions = {
  deps?: any[];
};

export function useDoc<T>(
  ref: DocumentReference | null,
  options?: UseDocOptions
) {
  const firestore = useFirestore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError>();
  const [data, setData] = useState<(T & { id: string }) | null>(null);
  const [snapshot, setSnapshot] = useState<DocumentSnapshot<DocumentData> | null>(
    null
  );

  useEffect(() => {
    if (!ref) {
      setLoading(false);
      return;
    }
    const unsubscribe = onSnapshot(
      ref,
      (doc) => {
        if (doc.exists()) {
          const data = { id: doc.id, ...doc.data() } as T & { id: string };
          setData(data);
        } else {
          setData(null);
        }
        setSnapshot(doc);
        setError(undefined);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
        console.error(`Error fetching document at ${ref.path}:`, err);
      }
    );
    return () => unsubscribe();
  }, (options?.deps || []).concat([firestore, ref]));

  return { loading, error, data, snapshot };
}
