const LOGO_URL = '/logo-256x169.webp';

let logo: HTMLImageElement | null = null;
const tinted = new Map<string, HTMLCanvasElement>();

/** The logo of the header. A canvas does not wait for an image on its own. */
export async function loadLogo(): Promise<void> {
  if (logo) return;

  const image = new Image();
  image.src = LOGO_URL;
  await image.decode();
  logo = image;
}

/** `null` while it is not loaded, or when it could not be. */
export const getLogo = (): HTMLImageElement | null => logo;

/** The logo in a single colour, for the backgrounds where its blue is not seen. */
export function getTintedLogo(color: string): HTMLCanvasElement | null {
  const cached = tinted.get(color);
  if (cached) return cached;
  if (!logo) return null;

  const canvas = document.createElement('canvas');
  canvas.width = logo.naturalWidth;
  canvas.height = logo.naturalHeight;
  const context = canvas.getContext('2d');
  if (!context) return null;

  context.drawImage(logo, 0, 0);
  context.globalCompositeOperation = 'source-in';
  context.fillStyle = color;
  context.fillRect(0, 0, canvas.width, canvas.height);
  tinted.set(color, canvas);
  return canvas;
}
