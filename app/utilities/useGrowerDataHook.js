import { useState, useEffect } from 'react';
import fetchPumpkins from './fetchPumpkins';
import fetchGrowerData from './fetchGrowerData';

export default function useGrowerData(growerId) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!growerId) return;
    let current = true;
    // UserProvider already read Users/{uid}. Do not fetch it again.
    Promise.all([fetchGrowerData(growerId), fetchPumpkins(growerId)])
      .then(([growerData, pumpkins]) => {
        if (current) setResult({ growerId, growerData, pumpkins });
      })
      .catch(() => {
        if (current) setResult({ growerId, error: true });
      });

    return () => { current = false; };
  }, [growerId]);

  if (!growerId) return { loading: false };
  return result?.growerId === growerId ? result : { loading: true };
}
