
import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import { Toaster } from "@/components/ui/toaster";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { defaultLocale } from '@/i18n-config';
import { figtree, roboto } from './fonts';
import "./globals.css";

// Static metadata for the root. Dynamic metadata will be added by child layouts.
export const metadata: Metadata = {
  title: "André Kanmegne Portfolio",
  description: "Portfolio of André Kanmegne, Software Engineer AI & Platform Engineering.",
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
};


export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The locale is forwarded by proxy.ts (middleware) as the `x-locale` header,
  // so <html lang> matches the actual page language (en/fr/de) instead of a
  // hardcoded "en". Falls back to the default locale for the root redirect.
  const lang = (await headers()).get('x-locale') ?? defaultLocale;
  return (
    <html
      lang={lang}
      className={`${figtree.variable} ${roboto.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta charSet="utf-8" />
        <meta name="format-detection" content="telephone=no" />
      </head>
      <body className="font-body antialiased" suppressHydrationWarning>
        {children}
        <Toaster />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
