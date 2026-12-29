import { cardArtTypes, type CardArtType } from '@/app/types/api/story.types';
import { CARD_WIDTH, cardColors, FOOTER_Y, MARGIN } from './constants';
import { getLogo, getTintedLogo } from './logo';
import { setTextFont, setTitleFont } from './text';
import type { CardFonts } from './types';

const LOGO_WIDTH = 100;
const LOGO_HEIGHT = 66;
/** The middle of the letters of the address. */
const MIDDLE_Y = FOOTER_Y - 12;

/** Colour of the address over the background of each card. */
const footerColors: Record<CardArtType, string> = {
  [cardArtTypes.drum]: cardColors.white,
  [cardArtTypes.skyline]: cardColors.white,
  [cardArtTypes.drums]: cardColors.navy,
  [cardArtTypes.duel]: cardColors.white,
  [cardArtTypes.year]: cardColors.navy,
  [cardArtTypes.crowd]: cardColors.navy,
  [cardArtTypes.poster]: cardColors.navy,
};

/** Cards with a blue background, where the blue of the logo is lost. */
const blueCards: CardArtType[] = [cardArtTypes.drum, cardArtTypes.year];

interface FooterOptions {
  type: CardArtType;
  address: string;
  fonts: CardFonts;
}

export function drawFooter(
  context: CanvasRenderingContext2D,
  { type, address, fonts }: FooterOptions
) {
  const color = footerColors[type];
  const logo = blueCards.includes(type) ? getTintedLogo(color) : getLogo();

  context.fillStyle = color;
  context.textAlign = 'left';
  if (logo) {
    context.drawImage(logo, MARGIN, MIDDLE_Y - LOGO_HEIGHT / 2, LOGO_WIDTH, LOGO_HEIGHT);
  } else {
    // Without the image, a card still says where it comes from
    setTitleFont(context, 42, fonts.title);
    context.fillText('Tamborradata', MARGIN, FOOTER_Y);
  }

  context.textAlign = 'right';
  setTextFont(context, 36, fonts.text);
  context.fillText(address, CARD_WIDTH - MARGIN, FOOTER_Y);
  context.textAlign = 'left';
}
