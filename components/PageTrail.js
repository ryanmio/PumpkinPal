'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from './ui/breadcrumb';

const privatePages = {
  'add-pumpkin': 'New pumpkin',
  'edit-pumpkin': 'Edit pumpkin',
  'add-measurement': 'Add measurement',
  'edit-measurement': 'Edit measurement',
  'my-stats': 'GPC profile',
  growersearch: 'Choose grower',
  'user-profile': 'User settings',
};

const publicPages = {
  search: 'GPC search',
  grower: 'Grower profile',
  'site-profile': 'Site profile',
  'pumpkin-details': 'Weigh-off entry',
  updates: 'Release notes',
};

export default function PageTrail() {
  const [, route, pumpkinId] = (usePathname() || '').split('/');
  const privatePage = Object.hasOwn(privatePages, route);
  // The private pumpkin details view already has its own breadcrumb.
  if (!privatePage && !Object.hasOwn(publicPages, route)) return null;
  const edit = route === 'edit-pumpkin' || route === 'edit-measurement';
  const showSearch = ['grower', 'site-profile', 'pumpkin-details'].includes(route);
  return (
    <header className="container mx-auto px-4 pt-6">
      <Breadcrumb>
        <BreadcrumbList className="pl-0">
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href={privatePage ? '/dashboard' : '/'}>{privatePage ? 'Dashboard' : 'Home'}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {(edit || showSearch) && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href={edit ? `/pumpkin/${pumpkinId}` : '/search'}>{edit ? 'Pumpkin details' : 'Search'}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
            </>
          )}
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="font-semibold">{privatePage ? privatePages[route] : publicPages[route]}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    </header>
  );
}
