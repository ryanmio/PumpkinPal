import { useEffect, useState } from 'react';
import { onSnapshot } from 'firebase/firestore';
import getGrowerSuggestions from '../utilities/getGrowerSuggestions';
import { pumpkinsForGrower, pumpkinRows } from '../utilities/fetchPumpkins';
import { trackUserEvent, trackError, GA_ACTIONS, GA_CATEGORIES } from '../utilities/error-analytics';

export default function useGrowerSearch() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!query.trim()) return;
    let current = true;
    const timer = setTimeout(async () => {
      trackUserEvent(GA_ACTIONS.Search_Initiated, GA_CATEGORIES.GrowerSearch);
      try {
        const matches = await getGrowerSuggestions(query);
        if (!current) return;
        trackUserEvent(GA_ACTIONS.Fetch_Suggestions_Success, GA_CATEGORIES.GrowerSearch);
        setSuggestions(matches);
      } catch {
        if (!current) return;
        trackError({}, 'getGrowerSuggestions', GA_CATEGORIES.GrowerSearch, GA_ACTIONS.Fetch_Suggestions_Failure);
        setError('Could not load grower suggestions. Please try again.');
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      current = false;
    };
  }, [query]);

  useEffect(() => {
    if (!selected) return;
    // Keep a live subscription only while previewing this grower's records.
    let current = true;
    const unsubscribe = onSnapshot(pumpkinsForGrower(selected), snapshot => {
      if (!current) return;
      setPreview(pumpkinRows(snapshot));
      trackUserEvent(GA_ACTIONS.Pumpkin_Data_Fetched, GA_CATEGORIES.GrowerSearch);
    }, () => {
      if (!current) return;
      trackError({}, 'preview', GA_CATEGORIES.GrowerSearch, GA_ACTIONS.Pumpkin_Data_Error);
      setError('Could not load the pumpkin preview. Please try again.');
    });
    return () => {
      current = false;
      unsubscribe();
    };
  }, [selected]);

  function changeQuery(value) {
    setQuery(value);
    setError('');
    setSuggestions([]);
    setSelected(null);
    setPreview(null);
  }

  function selectGrower(id) {
    if (id === selected) return;
    trackUserEvent(GA_ACTIONS.Grower_Selected, GA_CATEGORIES.GrowerSearch);
    setError('');
    setSelected(id);
    setPreview(null);
  }

  return { query, changeQuery, suggestions, selected, selectGrower, preview, error };
}
