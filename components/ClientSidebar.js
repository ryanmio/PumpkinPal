'use client'
import dynamic from 'next/dynamic';

// The sidebar depends on browser-only state, so it renders on the client only.
// Next 15 requires `ssr: false` dynamic imports to live in a Client Component.
const Sidebar = dynamic(() => import('./Sidebar'), { ssr: false });

export default function ClientSidebar() {
  return <Sidebar />;
}
