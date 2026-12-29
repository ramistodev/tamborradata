export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;

export const MARGIN = 72;
export const CONTENT_WIDTH = CARD_WIDTH - 2 * MARGIN;
export const CENTER_X = CARD_WIDTH / 2;
/** Over this line only the ornament: Instagram puts its header there. */
export const SAFE_TOP = 240;
/** Where the drawing can start, under the signature. */
export const ART_TOP = 400;
export const FOOTER_Y = 1842;
/** Between the title and the figures under it. */
export const TITLE_GAP = 22;

export const TURN = Math.PI * 2;

/** The same in both themes: a downloaded card does not know about them. */
export const cardColors = {
  blue: '#0050cc',
  light: '#4d8cff',
  sky: '#cfe0ff',
  navy: '#08101f',
  white: '#ffffff',
  /** What belongs to the person, as in the opening. */
  mine: '#ffd23f',
} as const;
