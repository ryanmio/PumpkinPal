import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';

export default function useStatsDocument(collection, id) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const snapshot = await getDoc(doc(db, collection, id));
        if (active) setResult({ id, data: snapshot.exists() ? { ...snapshot.data(), id: snapshot.id } : null });
      } catch {
        if (active) setResult({ id, error: true });
      }
    }
    load();
    return () => { active = false; };
  }, [collection, id]);

  return result?.id === id ? result : { loading: true };
}
