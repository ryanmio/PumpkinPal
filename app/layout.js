// app/layout.js
import { Inter as FontSans } from "next/font/google"; 
import 'chart.js/auto';
import "./globals.css";
import { GrowerContextProvider } from '../contexts/GrowerContext';
import { UserProvider } from '../contexts/UserContext';
import { DarkModeProvider } from '../contexts/DarkModeContext';
import { GoogleAnalytics } from '@next/third-parties/google';
import { Toaster } from 'react-hot-toast';
import { SpeedInsights } from "@vercel/speed-insights/next"
import { generateMetadata } from './utilities/generateMetadata';

import ClientSidebar from '../components/ClientSidebar';
import PageTrail from '../components/PageTrail';

// Google font
const fontSans = FontSans({
  subsets: ["latin"],
  display: "swap",
});

// Metadata for the page, to be managed with the Metadata API
export const metadata = generateMetadata('Home'); // Example usage, you can customize the parameter based on the page

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={fontSans.className}>
      <body>
        <noscript>You need to enable JavaScript to run this app.</noscript>
        <DarkModeProvider>
            <div className={`App flex flex-col min-h-screen`}>
              <UserProvider>
                <GrowerContextProvider>
                  <ClientSidebar />
                  <Toaster /> {/* Toast notifications available throughout the app */}
                  <div className="main-content flex-grow">
                    <PageTrail />
                    {children}
                  </div>
                </GrowerContextProvider>
              </UserProvider>
            </div>
          </DarkModeProvider>
        {process.env.NEXT_PUBLIC_TRACKING_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_TRACKING_ID} />
        )}
        <SpeedInsights />
      </body>
    </html>
  );
}
