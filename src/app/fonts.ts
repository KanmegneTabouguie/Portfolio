import localFont from 'next/font/local';

// Google-style type pairing: Figtree (display — the closest free stand-in for
// Product Sans/Google Sans) + Roboto (body/UI — Google's own typeface).
//
// SELF-HOSTED (next/font/local) on purpose. These were previously next/font/google
// imports, which download the woff2 from Google *at build time* — a momentary
// Google Fonts hiccup then fails the whole Vercel build (observed 2026-12-24).
// The variable Latin woff2 files are vendored under ./fonts/ (from the Fontsource
// @fontsource-variable/{figtree,roboto} packages, the same latin subset the old
// `subsets: ['latin']` used — covers EN/FR/DE incl. œ, ß, ü), so the build has
// zero network dependency and cannot fail on a font fetch.
export const figtree = localFont({
  src: [{ path: './fonts/figtree-latin-wght-normal.woff2', weight: '300 900', style: 'normal' }],
  variable: '--font-figtree',
  display: 'swap',
});

export const roboto = localFont({
  src: [{ path: './fonts/roboto-latin-wght-normal.woff2', weight: '100 900', style: 'normal' }],
  variable: '--font-roboto',
  display: 'swap',
});
