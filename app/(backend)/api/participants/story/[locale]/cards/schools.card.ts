import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { formatNumber } from '../lib/format';
import { rankSchools } from '../lib/rankSchools';
import { hasMeaningfulRank, hasMeaningfulSchoolRank } from '../lib/rules';
import { getPositionFacts } from './cardFacts';
import { anonymousParts, buildSignature } from './signature';

const SHOWN_SCHOOLS = 5;

/** The person's school among the ones with the name the most times. */
export const schoolsCard: CardBuilder = (context) => {
  const { person, nameTotal, nameSchools, locale, t } = context;
  const { name } = person;
  const ranked = rankSchools(nameSchools);
  const mine = ranked.find(({ schoolId }) => schoolId === person.schoolId);
  if (!mine || !hasMeaningfulRank(nameTotal.count) || ranked.length < SHOWN_SCHOOLS) return null;

  const top = ranked.slice(0, SHOWN_SCHOOLS);
  // Out of the first ones, it takes the last place
  const shown = top.includes(mine) ? top : [...top.slice(0, -1), mine];

  return {
    id: cardIds.schools,
    signature: buildSignature(context, anonymousParts.school),
    headline:
      mine.position === 1
        ? t('card.mySchoolFirst', { name })
        : t('card.mySchool', { name, position: formatNumber(mine.position, locale) }),
    sticker: null,
    facts: [
      { label: t('card.inMySchool', { name }), value: formatNumber(mine.count, locale) },
      ...(mine.rank !== null && hasMeaningfulSchoolRank(mine.count)
        ? [
            {
              label: t('card.positionInMySchool', { name }),
              value: formatNumber(mine.rank, locale),
            },
          ]
        : []),
      {
        label: t('card.editionsInMySchool', { name }),
        value: `${mine.editions}/${mine.totalEditions}`,
      },
      { label: t('card.total', { name }), value: formatNumber(nameTotal.count, locale) },
      ...getPositionFacts(context, { label: name, ...nameTotal }),
      { label: t('card.schoolsReached'), value: `${ranked.length}/${nameSchools.length}` },
    ],
    art: {
      type: cardArtTypes.drums,
      rows: shown.map((school) => ({
        label: school.schoolName,
        value: school.count,
        isMine: school === mine,
      })),
      hasAfter: ranked.length > shown.length,
    },
  };
};
