import type { DrumsArt } from '@/app/types/api/story.types';
import { CARD_HEIGHT, CARD_WIDTH, cardColors, CONTENT_WIDTH, MARGIN } from './constants';
import { drawFacts } from './drawFacts';
import { drawSignature } from './drawSignature';
import { fillCircle } from './shapes';
import { drawNote, drawTitle, fitTitle, revealLine } from './text';
import { easeOut, phase, spring, staggered } from './timing';
import type { CardPainting } from './types';

const TOP = 262;
const ROW_HEIGHT = 158;
const SMALLEST = 46;
const BIGGEST = 76;
/** From the last one up: the list goes on, but they still have to be read. */
const LAST_ALPHAS = [0.4, 0.75];
const TEXT_X = MARGIN + 2 * BIGGEST + 36;

/** The person's school among the rest, each one with a drum as big as its figure. */
export function drawDrumsCard({ context, content, art, frame }: CardPainting<DrumsArt>) {
  const { signature, headline, note, facts, fonts } = content;
  const { progress, beat } = frame;
  const { rows, hasAfter } = art;
  const max = Math.max(1, ...rows.map(({ value }) => value));

  context.fillStyle = cardColors.sky;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  rows.forEach(({ label, value, isMine }, index) => {
    const ratio = staggered(progress, [0.05, 0.65], index, rows.length);
    const radius =
      (SMALLEST + (value / max) * (BIGGEST - SMALLEST)) *
      spring(ratio) *
      (1 + (isMine ? beat * 0.08 : 0));
    const x = MARGIN + BIGGEST;
    const y = TOP + ROW_HEIGHT * (index + 0.5);

    context.save();
    context.globalAlpha = hasAfter && !isMine ? (LAST_ALPHAS[rows.length - 1 - index] ?? 1) : 1;
    fillCircle(context, x, y, radius, cardColors.navy);
    fillCircle(context, x, y, radius * 0.84, isMine ? cardColors.mine : cardColors.white);
    if (ratio > 0) {
      context.fillStyle = cardColors.navy;
      context.textAlign = 'center';
      const size = fitTitle(context, String(value), radius * 0.95, fonts.title, radius * 1.4);
      context.fillText(String(value), x, y + size * 0.36);
      context.textAlign = 'left';
    }
    context.fillStyle = isMine ? cardColors.blue : cardColors.navy;
    const labelSize = fitTitle(
      context,
      label,
      isMine ? 88 : 60,
      fonts.title,
      CARD_WIDTH - MARGIN - TEXT_X
    );
    revealLine(context, label, TEXT_X, y + labelSize * 0.35, labelSize, ratio);
    context.restore();
  });

  drawSignature(context, signature, { fonts, color: cardColors.navy, progress });

  context.fillStyle = cardColors.blue;
  const end = drawTitle(context, {
    text: headline,
    x: MARGIN,
    y: 1090,
    width: CONTENT_WIDTH,
    size: 112,
    maxLines: 3,
    family: fonts.title,
    ratio: phase(progress, 0.45, 0.85),
  });
  context.fillStyle = cardColors.navy;
  if (note) {
    drawNote(context, note, {
      x: MARGIN,
      y: end + 20,
      width: CONTENT_WIDTH,
      family: fonts.text,
      ratio: easeOut(phase(progress, 0.75, 1)),
    });
  }
  drawFacts(context, facts, { fonts, color: cardColors.navy, progress });
}
