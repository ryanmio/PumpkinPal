'use server'
// app/grower/[growerName]/page.js
import { cache, lazy, Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getAdminDb } from '../../../lib/firebaseAdmin';
import ProfileBackButton from '../../../components/ProfileBackButton';
import Header from './Header';
import SummarySection from './SummarySection';
const TableSection = lazy(() => import('./TableSection'));

// Metadata and the page request the same document. Share the read within
// this render only, not between requests.
const getGrower = cache(async name => {
  const snapshot = await getAdminDb().collection('Stats_Growers').doc(name).get();
  return snapshot.exists ? snapshot.data() : null;
});

export async function generateMetadata({ params }) {
  const growerName = decodeURIComponent((await params).growerName);
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://pumpkinpal.app';
  const grower = await getGrower(growerName).catch(() => null);
  if (!grower) return { title: 'Grower Profile - PumpkinPal' };

  const name = [grower.firstName, grower.lastName].filter(Boolean).join(' ') || growerName;
  const rank = String(grower.globalRanking ?? '').replace(/^Global: /, '');
  const title = `${name} - ${rank ? rank + ' Global Grower - ' : ''}Stats on PumpkinPal`;
  const description = `${name} GPC weigh-off history on PumpkinPal`;
  return {
    title,
    description,
    openGraph: {
      title, description, type: 'profile',
      url: `${baseUrl}/grower/${encodeURIComponent(growerName)}`,
      images: [{
        url: `${baseUrl}/api/og?title=${encodeURIComponent(name)}&rank=${encodeURIComponent(rank)}`,
        width: 1200, height: 630, alt: `${name} Profile`,
      }],
    },
  };
}

export default async function GrowerStatsProfile({ params }) {
  const growerName = decodeURIComponent((await params).growerName);
  let growerData;
  try {
    growerData = await getGrower(growerName);
  } catch {
    return <p role="alert" className="p-4">Unable to load this grower. Please try again.</p>;
  }
  if (!growerData) notFound();

  let pumpkins;
  try {
    const snapshot = await getAdminDb().collection('Stats_Pumpkins')
      .where('grower', '==', growerName)
      .select('weight', 'year', 'contestName').get();
    pumpkins = snapshot.docs.map(entry => ({ ...entry.data(), id: entry.id }));
  } catch {
    pumpkins = null;
  }

  return (
    <div className="min-h-screen flex justify-start flex-col container mx-auto px-4 pt-8 space-y-4 mb-12">
      <ProfileBackButton />
      <Header data={growerData} />
      <SummarySection data={growerData} />
      {pumpkins === null ? (
        <p role="alert">Unable to load weigh-off history. Please try again.</p>
      ) : pumpkins.length === 0 ? (
        <p>No weigh-off entries recorded.</p>
      ) : (
        <Suspense fallback={<p role="status">Loading weigh-off history…</p>}>
          <TableSection data={pumpkins} />
        </Suspense>
      )}
    </div>
  );
}
