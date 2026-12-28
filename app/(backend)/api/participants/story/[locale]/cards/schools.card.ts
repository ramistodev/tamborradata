import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { formatNumber } from '../lib/format';
import { rankSchools } from '../lib/rankSchools';
import { hasMeaningfulRank } from '../lib/rules';

const TOP_SCHOOLS = 5;

/** The schools with the name the most times. It does not say which one is the person's. */
export const schoolsCard: CardBuilder = ({ person, nameTotal, nameSchools, locale, t }) => {
  const { name } = person;
  const ranked = rankSchools(nameSchools);
  if (!hasMeaningfulRank(nameTotal.count) || ranked.length < TOP_SCHOOLS) return null;

  const top = ranked.slice(0, TOP_SCHOOLS);
  const [first, second] = top;
  const rest = ranked.length - top.length;

  return {
    id: cardIds.schools,
    headline:
      first.position === second.position
        ? t('card.topSchools', { name })
        : t('card.topSchool', { name, school: first.schoolName }),
    note: rest > 0 ? t('card.moreSchools', { count: rest }) : null,
    sticker: null,
    facts: [
      { label: t('card.schoolsReached'), value: `${ranked.length}/${nameSchools.length}` },
      { label: t('card.total', { name }), value: formatNumber(nameTotal.count, locale) },
    ],
    art: {
      type: cardArtTypes.drums,
      rows: top.map(({ schoolName, count }) => ({ label: schoolName, value: count })),
      hasAfter: rest > 0,
    },
  };
};
