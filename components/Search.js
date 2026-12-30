'use client';

import { useId } from 'react';
import Link from 'next/link';
import { liteClient as algoliasearch } from 'algoliasearch/lite';
import { InstantSearch, Hits, useSearchBox, useInstantSearch } from 'react-instantsearch';
import SearchHit, { collectionFor } from './SearchHit';

const searchClient = algoliasearch('SPV52PLJT9', process.env.NEXT_PUBLIC_ALGOLIA_API_KEY);

function SearchResults() {
  const { query, refine } = useSearchBox();
  const { results } = useInstantSearch();
  const listId = useId();
  // Reuse the current results. Stale hits must not become suggestions for a new query.
  const suggestions = query.trim() && results.query === query
    ? results.hits.filter(hit => hit.objectID && collectionFor(hit)).slice(0, 5)
    : [];

  return (
    <>
      <div className="flex justify-center p-2 sm:p-4">
        <input
          type="search"
          aria-label="Search for growers, pumpkins, or sites"
          list={listId}
          value={query}
          onChange={event => refine(event.currentTarget.value)}
          placeholder="Search for growers, pumpkins, or sites..."
          className="w-full max-w-lg rounded-md border border-gray-300 text-base sm:text-xl p-2"
        />
        <datalist id={listId}>
          {suggestions.map(hit => (
            <option key={hit.objectID} value={hit.objectID} label={collectionFor(hit).type} />
          ))}
        </datalist>
      </div>
      <Hits hitComponent={SearchHit} classNames={{
        root: 'p-5', list: 'flex flex-col', item: 'mb-4',
      }} />
      {query.trim() && (
        <div className="flex justify-center mt-4">
          <Link
            href={`/search?AllTypes%5Bquery%5D=${encodeURIComponent(query)}`}
            prefetch={false}
            className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          >
            View Full Results
          </Link>
        </div>
      )}
    </>
  );
}

export default function Search() {
  return (
    <div className="bg-f2eee3 text-36382e">
      <InstantSearch searchClient={searchClient} indexName="AllTypes">
        <SearchResults />
      </InstantSearch>
    </div>
  );
}
