'use client';

import { useContext, useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { toast } from 'react-hot-toast';
import { db, auth } from '../../firebase';
import { UserContext } from '../../contexts/UserContext';
import TableSection from '../grower/[growerName]/TableSection';
import { trackUserEvent, trackError, GA_CATEGORIES, GA_ACTIONS } from '../utilities/error-analytics';
import useGrowerSearch from './useGrowerSearch';

export default function GrowerSearch({ onSaved }) {
  const { user, setGrowerId } = useContext(UserContext);
  const { query, changeQuery, suggestions, selected, selectGrower, preview, error } = useGrowerSearch();
  const [saving, setSaving] = useState(false);

  async function confirm() {
    if (!selected || saving || !user || auth.currentUser?.uid !== user.uid) return;
    setSaving(true);
    trackUserEvent(GA_ACTIONS.Grower_Confirmed, GA_CATEGORIES.GrowerSearch);
    try {
      await updateDoc(doc(db, 'Users', user.uid), { growerId: selected });
      if (auth.currentUser?.uid !== user.uid) return;
      setGrowerId(selected);
      toast.success('Grower ID confirmed!');
      trackUserEvent(GA_ACTIONS.CONFIRM_GROWER_ID, GA_CATEGORIES.MY_STATS);
      onSaved();
    } catch {
      toast.error('Could not save your grower profile. Please try again.');
      trackError({}, 'confirm', GA_CATEGORIES.MY_STATS, GA_ACTIONS.CONFIRM_GROWER_ID);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="container mx-auto mt-4 flex flex-col space-y-4 bg-white shadow rounded-lg p-4 max-w-2xl">
      <h1 className="text-2xl font-bold text-center">Search for your name</h1>
      <label htmlFor="grower-name">Last name</label>
      <input id="grower-name" type="search" value={query} disabled={saving}
        onChange={event => changeQuery(event.target.value)}
        className="shadow border rounded w-full py-2 px-3 text-gray-700" />
      {suggestions.map(id => (
        <button key={id} type="button" onClick={() => selectGrower(id)}
          aria-pressed={selected === id} disabled={saving}
          className="bg-white shadow p-2 text-left hover:bg-gray-100 aria-pressed:bg-green-100">
          {id}
        </button>
      ))}
      {error && <p role="alert">{error}</p>}
      {selected && (
        <div className="flex flex-col mt-4">
          <h2 className="text-xl font-bold">Selected grower: {selected}</h2>
          {!preview && !error && <p role="status">Loading preview…</p>}
          {preview && (preview.length > 0 ? <TableSection data={preview} /> : <p>No entries recorded.</p>)}
          <button type="button" onClick={confirm} disabled={saving} aria-busy={saving}
            className="green-button self-center rounded-md px-4 py-2 text-white disabled:opacity-60">
            {saving ? 'Saving…' : 'Confirm'}
          </button>
        </div>
      )}
    </div>
  );
}
