'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useContext } from 'react';
import { GrowerContext } from '../contexts/GrowerContext';
import { trackUserEvent, GA_ACTIONS, GA_CATEGORIES } from '../app/utilities/error-analytics';

const collections = {
  Stats_Growers: {
    type: 'Grower', route: 'grower', icon: 'grower',
    fields: [['Lifetime max', 'LifetimeMaxWeight', ' lbs'], ['Entries', 'NumberOfEntries']],
  },
  Stats_Pumpkins: {
    type: 'Pumpkin', route: 'pumpkin-details', icon: 'entry',
    fields: [['Year', 'year'], ['Grower', 'grower']],
  },
  Stats_Sites: {
    type: 'Site', route: 'site-profile', icon: 'site',
    fields: [['Site record', 'Site Record', ' lbs'], ['Entries', 'Total Entries']],
  },
};

export function collectionFor(hit) {
  const key = hit.path?.split('/')[0];
  return Object.hasOwn(collections, key) ? collections[key] : null;
}

export default function SearchHit({ hit }) {
  const { setGrowerName } = useContext(GrowerContext);
  const collection = collectionFor(hit);
  if (!collection || !hit.objectID) return null;

  const handleClick = () => {
    trackUserEvent(GA_ACTIONS.SEARCH_CLICK, GA_CATEGORIES.SEARCH);
    if (collection.route === 'grower') setGrowerName(hit.objectID);
  };

  return (
    <Link
      href={`/${collection.route}/${encodeURIComponent(hit.objectID)}`}
      prefetch={false}
      onClick={handleClick}
      className="flex items-center gap-4 mx-auto max-w-lg rounded-lg bg-white p-4 shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-green-700"
    >
      <Image src={`/icons/${collection.icon}_icon.svg`} width={36} height={36} alt="" className="shrink-0" />
      <div className="min-w-0 flex-1 break-words">
        <span className="text-xs font-semibold uppercase tracking-wide text-green-800">{collection.type}</span>
        <h3 className="text-lg font-semibold text-gray-900">{hit.objectID}</h3>
        {collection.fields.map(([label, key, suffix = '']) => {
          const value = hit[key];
          if (value == null || value === '') return null;
          return <p key={key} className="text-sm text-gray-600">{label}: {value}{suffix}</p>;
        })}
      </div>
      <span aria-hidden="true" className="text-xl text-gray-600">→</span>
    </Link>
  );
}
