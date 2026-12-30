'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import ProfileBackButton from '../../../components/ProfileBackButton';
import ProfileSkeleton from '../../../components/ProfileSkeleton';
import useStatsDocument from '../../utilities/useStatsDocument';

const PumpkinRankingsCard = dynamic(() => import('./PumpkinRankingsCard'), {
  loading: () => <div role="status" className="h-40 rounded bg-white p-4">Loading rankings…</div>,
});

function Field({ label, value, route, description }) {
  const missing = value == null || String(value).trim() === '';
  return (
    <p>
      <b title={description}>{label}:</b>{' '}
      {missing ? 'Not reported' : route ? (
        <Link href={`/${route}/${encodeURIComponent(value)}`} prefetch={false} className="text-current hover:underline">{value}</Link>
      ) : value}
    </p>
  );
}

export default function PumpkinDetails() {
  const { id } = useParams();
  const { loading, error, data } = useStatsDocument('Stats_Pumpkins', decodeURIComponent(id));
  if (loading) return <ProfileSkeleton label="pumpkin details" />;
  if (error) return <p className="p-4" role="alert">Unable to load this pumpkin. Please try again.</p>;
  if (!data) return <p className="p-4">No such pumpkin.</p>;

  return (
    <div className="container mx-auto px-4 pt-10 flex flex-col space-y-4">
      <ProfileBackButton />
      <div className="bg-white shadow rounded-lg p-4 mb-4">
        <h1>{data.id} {data.name}</h1>
        <Field label="Grower" value={data.grower} route="grower" />
        <Field label="OTT (Over the Top)" value={data.ott} description="Circumference plus side-to-side and end-to-end measurements" />
        <Field label="Weight (lbs)" value={data.weight} />
        <Field label="Seed" value={data.seed} />
        <Field label="Pollinator" value={data.pollinator} />
        <Field label="Year" value={data.year} />
        <Field label="State" value={data.state} />
        <Field label="Site" value={data.contestName} route="site-profile" />
      </div>
      <PumpkinRankingsCard data={data} />
    </div>
  );
}
