
'use client';
import {
  Firestore,
  onSnapshot,
  Query,
  DocumentData,
  FirestoreError,
  QuerySnapshot,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useFirestore } from '../provider';

export type UseCollectionOptions = {
  deps?: any[];
};

function useData<T>(
  query: Query | null,
  options?: UseCollectionOptions
): {
  loading: boolean;
  error: FirestoreError | undefined;
  data: (T & { id: string })[] | null;
  snapshot: QuerySnapshot<DocumentData> | null;
} {
  const firestore = useFirestore();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError>();
  const [data, setData] = useState<(T & { id: string })[] | null>(null);
  const [snapshot, setSnapshot] = useState<QuerySnapshot<DocumentData> | null>(
    null
  );

  useEffect(() => {
    if (!query) {
      setLoading(false);
      return;
    }
    const unsubscribe = onSnapshot(
      query,
      (querySnapshot) => {
        const data = querySnapshot.docs.map(
          (doc) =>
            ({
              id: doc.id,
              ...doc.data(),
            } as T & { id: string })
        );
        setData(data);
        setSnapshot(querySnapshot);
        setError(undefined);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, (options?.deps || []).concat([firestore, query]));

  return { loading, error, data, snapshot };
}

export function useCollection<T>(
  query: Query | null,
  options?: UseCollectionOptions
) {
  return useData<T>(query, options);
}
