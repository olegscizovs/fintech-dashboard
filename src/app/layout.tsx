import './globals.css';
import React from 'react';
import Sidebar from '@/components/Sidebar';
import NotesModal from '@/components/NotesModal';
import { LocalizationProvider } from '@/hooks/useLocalization';
import { UIProvider } from '@/context/UIContext';

export const metadata = {
  title: 'Secure FinTech Full-Stack Dashboard',
  description: 'Banking-grade telemetry analysis, encrypted ledger notepad, and localized metrics.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" suppressHydrationWarning />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" suppressHydrationWarning />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet" suppressHydrationWarning />
      </head>
      <body className="flex min-h-screen">
        <LocalizationProvider>
          <UIProvider>
            <Sidebar />
            <main className="flex-1 p-6 md:p-8 overflow-y-auto w-full">
              <div className="max-w-6xl mx-auto">
                {children}
              </div>
            </main>
            <NotesModal />
          </UIProvider>
        </LocalizationProvider>
      </body>
    </html>
  );
}

