'use client'
// app/search/page.js
import { liteClient as algoliasearch } from 'algoliasearch/lite';
import { SearchBox, Hits, Configure } from 'react-instantsearch'; 
import SearchHit from '../../components/SearchHit';
import { InstantSearchNext } from 'react-instantsearch-nextjs';

const searchClient = algoliasearch('SPV52PLJT9', process.env.NEXT_PUBLIC_ALGOLIA_API_KEY);

const SearchPage = () => {
  return (
    <div className="bg-f2eee3 text-36382e pt-8">
      <InstantSearchNext
        searchClient={searchClient}
        indexName="AllTypes"
        routing
      >
        <Configure hitsPerPage={10} />
        <div className="p-4 flex justify-center">
          <div className="flex items-center bg-white rounded-lg shadow-md p-2 mx-auto max-w-lg w-full">
            <svg
              className="h-6 w-6 text-gray-500 ml-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <SearchBox
              aria-label="Search for growers, pumpkins, or sites"
              placeholder="Search for growers, pumpkins, or sites..."
            />
          </div>
        </div>
        <Hits hitComponent={SearchHit} classNames={{
          root: 'p-5',
          list: 'flex flex-col',
          item: 'mb-2'
        }} />
      </InstantSearchNext>
    </div>
  );
};

export default SearchPage;
