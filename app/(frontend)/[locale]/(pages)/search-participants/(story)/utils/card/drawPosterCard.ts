import type { PosterArt } from '@/app/types/api/story.types';
import {
  ART_TOP,
  CARD_HEIGHT,
  CARD_WIDTH,
  cardColors,
  CONTENT_WIDTH,
  TITLE_GAP,
  MARGIN,
} from './constants';
import { drawFacts, getFactsTop } from './drawFacts';
import { drawSignature } from './drawSignature';
import { getEdgeAlpha } from './edges';
import { drawStick } from './shapes';
import { drawTitle, fitTitle, revealLine, setTitleFont } from './text';
import { phase, spring, staggered } from './timing';
import type { CardPainting } from './types';

const WORDS_HEIGHT = 440;
/** From the top of the letters to the line they stand on, for a size of 1. */
const WORD_ASCENT = 0.76;
const WORD_GAP = 0.1;
/** Wider than the card: the words are as big as they fit. */
const BIGGEST_WORD = 520;
const BASE_Y = 1190;
const LONGEST = 170;

/** The name as a poster, over all the editions, with the ones of the person in another colour. */
export function drawPosterCard({ context, content, art, frame }: CardPainting<PosterArt>) {
  const { signature, headline, facts, fonts } = content;
  const { progress, beat } = frame;
  const { lines, points } = art;

  context.fillStyle = cardColors.mine;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  const sizes = lines.map((line) =>
    fitTitle(context, line, BIGGEST_WORD, fonts.title, CONTENT_WIDTH + 12)
  );
  // The gap is the one of the biggest of both, or a big word would touch a small one over it
  const heights = sizes.map(
    (size, index) => size * WORD_ASCENT + Math.max(size, sizes[index + 1] ?? 0) * WORD_GAP
  );
  const height = heights.reduce((sum, value) => sum + value, 0);
  const shrink = Math.min(1, WORDS_HEIGHT / height);
  let y = ART_TOP;

  context.fillStyle = cardColors.navy;
  lines.forEach((line, index) => {
    const size = sizes[index] * shrink;
    setTitleFont(context, size, fonts.title);
    revealLine(
      context,
      line,
      MARGIN - 6,
      y + size * WORD_ASCENT,
      size,
      staggered(progress, [0, 0.5], index, lines.length)
    );
    y += heights[index] * shrink;
  });

  const max = Math.max(1, ...points.map(({ value }) => value));
  const step = CONTENT_WIDTH / points.length;
  points.forEach((point, index) => {
    const ratio = spring(staggered(progress, [0.3, 0.8], index, points.length));
    const isMine = point.mine !== null;
    const to = Math.max(0, (point.value / max) * LONGEST * ratio + (isMine ? beat * 26 : 0));

    context.save();
    context.translate(MARGIN + step * (index + 0.5), BASE_Y);
    context.globalAlpha = getEdgeAlpha(index, points.length, art);
    drawStick(context, point, {
      from: 0,
      to,
      width: isMine ? 14 : 8,
      color: isMine ? cardColors.blue : cardColors.navy,
      background: cardColors.mine,
    });
    if (point.mine) {
      // Upright, as two editions in a row are next to each other
      context.translate(0, -to - 42);
      context.rotate(-Math.PI / 2);
      context.globalAlpha = phase(progress, 0.75, 0.95);
      context.fillStyle = cardColors.blue;
      setTitleFont(context, 44, fonts.title);
      context.fillText(point.mine, 0, 15);
    }
    context.restore();
  });
  context.fillStyle = cardColors.navy;
  context.fillRect(MARGIN, BASE_Y, CONTENT_WIDTH * phase(progress, 0.2, 0.5), 8);

  drawSignature(context, signature, { fonts, color: cardColors.navy, progress });

  context.fillStyle = cardColors.navy;
  drawTitle(context, {
    text: headline,
    x: MARGIN,
    y: BASE_Y + 42,
    width: CONTENT_WIDTH,
    bottom: getFactsTop(facts) - TITLE_GAP,
    size: 76,
    maxLines: 2,
    family: fonts.title,
    ratio: phase(progress, 0.55, 0.9),
  });
  drawFacts(context, facts, { fonts, color: cardColors.navy, progress });
}
