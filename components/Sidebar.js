'use client'
import React, { useContext, useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import { Newspaper } from 'lucide-react';
import Link from 'next/link';
import { UserContext } from '../contexts/UserContext';
import dynamic from 'next/dynamic'; // Dynamically import the Logout component with SSR disabled
const Logout = dynamic(() => import('./ui/Logout'), { ssr: false });
import MenuIcon from '../public/icons/MenuIcon';
import SignInButton from './ui/SignInButton';

const links = [
  { href: '/dashboard', mobile: 'Home', label: 'Dashboard', Icon: require('../public/icons/DashboardIcon').default },
  { href: '/add-pumpkin', mobile: 'New', label: 'New Pumpkin', Icon: require('../public/icons/AddPumpkinIcon').default },
  { href: '/add-measurement', mobile: 'Measure', label: 'Add Measurement', Icon: require('../public/icons/AddMeasurementIcon').default },
  { href: '/search', mobile: 'Search', label: 'GPC Search', Icon: require('../public/icons/SearchIcon').default },
  { href: '/my-stats', mobile: 'Profile', label: 'GPC Profile', Icon: require('../public/icons/MyStatsIcon').default },
  { href: '/user-profile', label: 'User Settings', Icon: require('../public/icons/SettingsIcon').default },
  { href: '/updates', label: 'Release notes', Icon: Newspaper }
];

function Sidebar() {
  const { user: currentUser } = useContext(UserContext);
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname, currentUser]);

  useEffect(() => {
    if (!isOpen) return;
    const close = event => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [isOpen]);

  return <>
    <nav className="fixed top-0 z-50 w-full dark:bg-gray-800">
      <div className="flex items-center justify-between px-3 py-3 lg:px-5 lg:pl-3">
        <div className="flex items-center">
        {currentUser && (
          <button
            onClick={() => setIsOpen(open => !open)}
            aria-expanded={isOpen}
            aria-controls="logo-sidebar"
            type="button"
            className="inline-flex items-center p-2 text-sm text-gray-500 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:text-gray-400 dark:hover:bg-gray-700 dark:focus:ring-gray-600"
          >
            <span className="sr-only">{isOpen ? 'Close menu' : 'Open menu'}</span>
            <MenuIcon color="white" />
          </button>
        )}
      </div>
        <div className="flex items-center justify-center w-full">
          <Link href={currentUser ? "/dashboard" : "/"} passHref>
            <Image src="/logowide.png" width={125} height={40} alt="PumpkinPal" className="App-logo w-auto" />
          </Link>
        </div>
        <div className="flex items-center">
          {currentUser ? (
            <Logout />
          ) : (
            <SignInButton />
          )}
        </div>
      </div>
    </nav>
     {currentUser && (
      <aside id="logo-sidebar" className={`fixed top-0 left-0 z-40 w-64 h-screen pt-20 transition-transform ${isOpen ? 'open' : 'closed'} bg-white border-r border-gray-200 dark:bg-gray-800 dark:border-gray-700`} aria-label="Sidebar">
        <div className="h-full px-3 pb-4 overflow-y-auto bg-white dark:bg-gray-800">
          <ul className="space-y-2 font-medium pl-0">
            {links.map(({ href, label, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={pathname === href ? 'page' : undefined}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center p-2 text-gray-900 rounded-lg dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 group link">

                  <span aria-hidden="true"><Icon className="icon-hover h-5 w-5" /></span>
                  <span className="ml-3">{label}</span>

                </Link>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    )}
    {currentUser && (
      <nav id="mobile-nav" aria-label="Quick links"
        className="fixed inset-x-0 bottom-0 z-30 flex border-t bg-white shadow md:hidden">
        {links.filter(link => link.mobile).map(({ href, label, mobile, Icon }) => (
          <Link key={href} href={href} aria-label={label}
            aria-current={pathname === href ? 'page' : undefined}
            onClick={() => setIsOpen(false)}
            className="flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-xs text-gray-800 hover:bg-gray-100 aria-[current=page]:bg-green-100 aria-[current=page]:font-bold">
            <span aria-hidden="true"><Icon /></span>
            {mobile}
          </Link>
        ))}
      </nav>
    )}
  </>;
}

export default Sidebar;
