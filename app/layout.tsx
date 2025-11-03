import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "../lib/authOptions";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DevFest Treasure Hunt",
  description: "An exciting treasure hunt game for DevFest participants",
};

interface ExtendedSession {
  user?: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string;
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = (await getServerSession(authOptions)) as ExtendedSession | null;
  
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <SessionProvider>
          <nav className="bg-indigo-600 text-white p-4">
            <div className="max-w-6xl mx-auto flex justify-between items-center">
              <Link href="/" className="text-xl font-bold">
                DevFest Treasure Hunt
              </Link>
              <div className="flex space-x-4">
                <Link href="/" className="hover:underline">
                  Home
                </Link>
                <Link href="/leaderboard" className="hover:underline">
                  Leaderboard
                </Link>
                {session?.user?.role && (
                  <Link href="/admin" className="hover:underline">
                    Admin
                  </Link>
                )}
                {session ? (
                  <Link href={`/api/auth/signout`} className="hover:underline">
                    Sign Out
                  </Link>
                ) : (
                  <Link href="/auth/signin" className="hover:underline">
                    Sign In
                  </Link>
                )}
              </div>
            </div>
          </nav>
          <main>{children}</main>
        </SessionProvider>
      </body>
    </html>
  );
}
