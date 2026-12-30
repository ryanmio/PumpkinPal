'use client';

import { useEffect, useId, useState } from 'react';
import { collection, documentId, endAt, getDocs, limit, orderBy, query, startAt } from 'firebase/firestore';
import { db } from '../firebase';

// This is a suggestion, not a constraint: unlisted crosses and names are valid.
export default function LineageInput({ name, value = '', onChange }) {
  const list = useId();
  const [focused, setFocused] = useState(false);
  const [matches, setMatches] = useState([]);
  const seed = name === 'maternalLineage';
  const prefix = (value ?? '').trim();

  useEffect(() => {
    setMatches([]);
    if (!focused || prefix.length < 2 || prefix.includes('/')) return;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const entries = query(
          collection(db, 'Stats_Pumpkins'),
          orderBy(documentId()), startAt(prefix), endAt(prefix + '\uf8ff'), limit(6),
        );
        const snapshot = await getDocs(entries);
        if (active) setMatches(snapshot.docs.map(entry => entry.id));
      } catch {
        // A failed optional lookup must not block manual entry.
      }
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [focused, prefix]);

  return (
    <div className="field space-y-1">
      <label htmlFor={name} className="block text-left">{seed ? 'Seed' : 'Cross'}:</label>
      <input id={name} name={name} list={list} placeholder={seed ? '1375 Connolly' : '1676 New or Self'}
        value={value ?? ''} onChange={onChange}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        className="w-full p-2 border-2 border-gray-300 rounded" />
      <datalist id={list}>
        {!seed && <option value="Self" />}
        {matches.map(id => <option key={id} value={id} />)}
      </datalist>
    </div>
  );
}
