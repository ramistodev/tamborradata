import { cardArtTypes, cardIds, type CardFact, type DuelSide } from '@/app/types/api/story.types';
import type { CardBuilder, StoryContext, SurnameTotal } from '../types';
import { findSchool } from '../lib/buildSchoolPresence';
import { formatList, formatNumber, toBasqueYear } from '../lib/format';
import { hasMeaningfulRank } from '../lib/rules';
import { getCardEditions, getMyYear } from './cardEditions';
import { anonymousParts, buildSignature } from './signature';

/** With more, only how many times in all of them fits in a line. */
const MAX_LISTED_EDITIONS = 2;

/** Both surnames, with the person between them. */
export const surnamesCard: CardBuilder = (context) => {
  const { person, surnames, t } = context;
  if (surnames.length === 0) return null;

  const { hasBefore, hasAfter } = getCardEditions(context);
  const [first, second] = person.surnames.map(({ label }) => label);

  return {
    id: cardIds.surnames,
    signature: buildSignature(context, anonymousParts.surname),
    headline: second
      ? t('card.iAmBoth', { name: person.name, first, second })
      : t('card.iAm', { name: person.name, surname: first }),
    sticker: null,
    // Two surnames take the whole card
    facts: surnames.length === 1 ? buildFacts(surnames[0], context) : [],
    art: {
      type: cardArtTypes.duel,
      hasBefore,
      hasAfter,
      sides: surnames.map((surname) => buildSide(surname, context)),
    },
  };
};

function buildSide(surname: SurnameTotal, context: StoryContext): DuelSide {
  const { label, count, rank, editionCounts } = surname;
  const { person, editions, locale, t } = context;

  if (rank === null || !hasMeaningfulRank(count)) {
    return {
      label,
      detail: t('card.times', { count }),
      best: null,
      mine: null,
      count,
      points: null,
    };
  }

  const bestCount = Math.max(...editionCounts);
  const { year } = editions[editionCounts.indexOf(bestCount)];
  const isTied = editionCounts.filter((value) => value === bestCount).length > 1;
  const { items, start } = getCardEditions(context);
  const isBestMine = !isTied && person.years.length === 1 && person.years[0] === year;

  return {
    label,
    detail: t('card.timesAndRank', { count, rank: formatNumber(rank, locale) }),
    best: isTied
      ? t('card.most', { count: bestCount })
      : t('card.best', { year: String(year), yearOf: toBasqueYear(year), count: bestCount }),
    mine: isBestMine ? null : getMine(surname, context),
    count,
    points: items.map((edition, index) => ({
      value: editionCounts[start + index],
      isPartial: edition.isPartial,
      mine: getMyYear(edition),
    })),
  };
}

/** How many times it was heard in the editions of the person. */
function getMine(
  { editionCounts }: SurnameTotal,
  { editions, locale, t }: StoryContext
): string | null {
  const mine = editions
    .map(({ year, isMine }, index) => ({ year, isMine, count: editionCounts[index] }))
    .filter(({ isMine, count }) => isMine && count > 0);
  if (mine.length === 0) return null;

  if (mine.length > MAX_LISTED_EDITIONS) {
    const count = mine.reduce((total, edition) => total + edition.count, 0);
    return t('card.inMyEditions', { editions: mine.length, count });
  }

  return formatList(
    mine.map(({ year, count }) =>
      t('card.inMyEdition', { count, year: String(year), yearOf: toBasqueYear(year) })
    ),
    locale
  );
}

function buildFacts(
  { label, schools, editionCounts }: SurnameTotal,
  { person, locale, t }: StoryContext
): CardFact[] {
  const mine = findSchool(schools, person.schoolId);

  return [
    ...(mine && mine.count > 0
      ? [{ label: t('card.inMySchool', { name: label }), value: formatNumber(mine.count, locale) }]
      : []),
    {
      label: t('card.schoolsReached'),
      value: `${schools.filter(({ count }) => count > 0).length}/${schools.length}`,
    },
    {
      label: t('card.editionsWith', { name: label }),
      value: `${editionCounts.filter((count) => count > 0).length}/${editionCounts.length}`,
    },
  ];
}
