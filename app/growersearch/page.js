'use client';

import { useContext } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { UserContext } from '../../contexts/UserContext';
import GrowerSearch from '../my-stats/GrowerSearch';

export default function GrowerSearchPage() {
  const { user } = useContext(UserContext);
  const router = useRouter();
  if (!user) return <Link href="/login">Sign in to choose your grower profile</Link>;
  return <GrowerSearch key={user.uid} onSaved={() => router.push('/my-stats')} />;
}
