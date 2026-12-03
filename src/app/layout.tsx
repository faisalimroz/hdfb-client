import type { Metadata } from 'next';
import { Inter, Noto_Sans_Bengali } from 'next/font/google';
import { Toaster } from 'react-hot-toast';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const notoBengali = Noto_Sans_Bengali({
  subsets: ['bengali'],
  variable: '--font-bengali',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Human Development Forum Bangladesh (HDFB)',
  description:
    'Human Development Forum Bangladesh (HDFB) is a non-profit humanitarian organization advancing education, climate resilience, health, and community relief across Bangladesh.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${notoBengali.variable}`}>
      <body className="min-h-screen bg-white text-[#0F294A] antialiased font-sans">
        <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
        {children}
      </body>
    </html>
  );
}
