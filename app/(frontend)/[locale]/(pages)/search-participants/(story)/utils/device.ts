/** An iPhone or an iPad. The iPad says it is a Mac, but no Mac has a touch screen. */
export const isAppleMobile = (): boolean =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

export const isMobile = (): boolean => isAppleMobile() || /Android/.test(navigator.userAgent);
