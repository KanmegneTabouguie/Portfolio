import { Figtree, Roboto } from 'next/font/google';

// Google-style type pairing: Figtree (display the closest free stand-in for
// Product Sans/Google Sans) + Roboto (body/UI Google's own typeface).
//
// Fonts live in this dedicated module (the Next-recommended pattern) so each
// next/font/google call is isolated from the layout render. This avoids the
// Turbopack font-resolver error ("next/font/google queries have exactly one
// entry") that fired on the two-font import in layout.tsx on a cold build.
export const figtree = Figtree({
  subsets: ['latin'],
  variable: '--font-figtree',
  display: 'swap',
});

export const roboto = Roboto({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-roboto',
  display: 'swap',
});
