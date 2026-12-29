import type { Metadata } from 'next';
import { ClerkProvider, SignedIn, UserButton } from '@clerk/nextjs';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import Providers from '@/app/providers';
import { syncClerkUser } from '@/app/actions';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Feedback Hub',
  description:
      'A feedback management platform for feature requests, voting, and product discussions.',
};

export default async function RootLayout({
                                           children,
                                         }: Readonly<{
  children: React.ReactNode;
}>) {
  try {
    await syncClerkUser();
  } catch (error) {
    if (
        !(error instanceof Error) ||
        error.message !== 'User not authenticated'
    ) {
      throw error;
    }
  }

  return (
      <ClerkProvider>
        <html lang="en">
        <body
            className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
        <Providers>
          <header className="flex justify-end items-center p-4 gap-4 h-16">
            <SignedIn>
              <UserButton />
            </SignedIn>
          </header>

          {children}
        </Providers>
        </body>
        </html>
      </ClerkProvider>
  );
}
