'use client';

import { createContext, useEffect, useMemo, useState } from 'react';
import { auth, db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import Spinner from '../components/ui/Spinner';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [growerId, setGrowerId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState(false);

  useEffect(() => {
    let version = 0;
    const unsubscribe = auth.onAuthStateChanged(async nextUser => {
      const request = ++version;
      setUser(nextUser);
      setGrowerId(null);
      setProfileError(false);
      setLoading(Boolean(nextUser));
      if (!nextUser) return;

      try {
        const snapshot = await getDoc(doc(db, 'Users', nextUser.uid));
        if (request === version) setGrowerId(snapshot.data()?.growerId || null);
      } catch {
        if (request === version) setProfileError(true);
      } finally {
        if (request === version) setLoading(false);
      }
    });
    return () => {
      version++;
      unsubscribe();
    };
  }, []);

  const contextValue = useMemo(() => ({
    user, growerId, setGrowerId, loading, profileError,
  }), [user, growerId, loading, profileError]);

  if (loading) {
    return <div className="flex h-screen items-center justify-center"><Spinner /></div>;
  }
  return <UserContext.Provider value={contextValue}>{children}</UserContext.Provider>;
};
