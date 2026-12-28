import { storyContentTypes } from '@/app/types/api/story.types';
import type { ChapterBuilder } from '../types';
import { fillYears, getStatus } from '../lib/buildEvolution';

/** The total and the person's part in it are told by the client while the story loads. */
export const introChapter: ChapterBuilder = ({ person, editions, t }) => {
  const from = editions[0].year;
  const to = editions[editions.length - 1].year;
  const count = person.years.length;

  return {
    question: null,
    scenes: [
      {
        id: 'intro',
        title: t('intro.title', { name: person.name }),
        text: t('intro.text'),
        content: { type: storyContentTypes.message },
      },
      {
        id: 'editions',
        title: t('editions.title', { school: person.school.canonicalName }),
        text: t('editions.text', {
          count,
          total: editions.length,
          from: String(from),
        }),
        content: {
          type: storyContentTypes.editions,
          editions: fillYears(editions, from, to).map(({ year, edition }) => ({
            year,
            status: getStatus(edition),
            isMine: edition?.isMine ?? false,
          })),
        },
      },
    ],
  };
};
