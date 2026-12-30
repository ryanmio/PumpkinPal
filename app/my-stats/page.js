'use client';

import { useContext, useState, memo } from 'react';
import Link from 'next/link';
import { UserContext } from '../../contexts/UserContext';
import Header from '../grower/[growerName]/Header';
import SummarySection from '../grower/[growerName]/SummarySection';
import TableSection from '../grower/[growerName]/TableSection';
import GrowerSearch from './GrowerSearch';
import Spinner from '../../components/ui/Spinner';
import useGrowerData from '../utilities/useGrowerDataHook';
import { trackUserEvent, GA_ACTIONS, GA_CATEGORIES } from '../utilities/error-analytics';

const GrowerStats = memo(function GrowerStats({ data, pumpkins }) {
  return (
    <>
      <Header data={data} />
      <SummarySection data={data} />
      <TableSection data={pumpkins} />
    </>
  );
});

export default function MyStats() {
  const { user, growerId, profileError } = useContext(UserContext);
  const [editing, setEditing] = useState(false);
  const { growerData, pumpkins, loading, error } = useGrowerData(user && growerId);

  if (!user) return <Link href="/login">Sign in to view your GPC profile</Link>;
  if (profileError) return <p role="alert">Unable to load your profile. Please try again.</p>;
  if (editing || !growerId) return <GrowerSearch key={user.uid} onSaved={() => setEditing(false)} />;
  if (loading) return <Spinner />;

  function edit() {
    setEditing(true);
    trackUserEvent(GA_ACTIONS.EDIT_GROWER_ID, GA_CATEGORIES.MY_STATS);
  }

  return (
    <div className="container mx-auto px-4 pt-10 flex flex-col space-y-4">
      {error ? (
        <p role="alert">Unable to load these stats. Please try again.</p>
      ) : growerData ? (
        <GrowerStats data={growerData} pumpkins={pumpkins} />
      ) : (
        <p role="status">This grower could not be found. Choose a different profile.</p>
      )}
      <div className="bg-white shadow rounded-lg p-4">
        <p><b>Grower ID:</b> {growerId}</p>
        <button type="button" onClick={edit} className="green-button rounded-md px-4 py-2 text-white">Change</button>
      </div>
    </div>
  );
}
