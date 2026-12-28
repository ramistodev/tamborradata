import { Anybody } from 'next/font/google';

/**
 * Display font of the story: titles, big numbers, names and years. It is not with the global fonts
 * because the rest of the pages do not use it.
 *
 * `wdth` has to be asked for: without it the width animations do nothing and give no error. There is
 * no `weight` so the font stays variable.
 */
export const anybody = Anybody({
  subsets: ['latin'],
  axes: ['wdth'],
  // Not `--font-anybody`: that is the Tailwind token, which would point to itself
  variable: '--font-anybody-face',
  display: 'swap',
  // The build joins the styles of all the fonts, so every page would preload this one. The dialog asks
  // for it when it opens
  preload: false,
});
