import { useState, useEffect } from 'react';
import { addDocument, updateDocument, db } from '@/lib/firebase';
import { collection, query, where, limit, onSnapshot } from 'firebase/firestore';
import { useFirebaseAuth } from '@/lib/FirebaseAuthContext';
const COLLECTION = 'focusSessions';

export function useSessions() {
  const { user } = useFirebaseAuth();
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    const q = query(
      collection(db, COLLECTION), 
      where('userId', '==', user.uid),
      limit(200)
    );
    
    const unsubscribe = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort in-memory natively as firebase didn't allow without index
      data.sort((a, b) => {
        const aVal = a.createdAt?.toMillis ? a.createdAt.toMillis() : (a.createdAt || 0);
        const bVal = b.createdAt?.toMillis ? b.createdAt.toMillis() : (b.createdAt || 0);
        return bVal - aVal;
      });
      setSessions(data);
      setIsLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const addSession = async (data) => {
    if (!user) return;
    const id = await addDocument(COLLECTION, user.uid, data);
    setSessions(prev => [{ id, userId: user.uid, ...data }, ...prev]);
    return id;
  };

  return { sessions, isLoading, addSession };
}