import {
  chartVariants,
  editionStatuses,
  storyContentTypes,
  type StoryScene,
} from '@/app/types/api/story.types';
import { formatList, formatNumber, formatPercentage, toBasqueYear } from '../lib/format';
import { hasMeaningfulRank, isOnlyMine } from '../lib/rules';
import { getSchoolChange } from '../lib/schoolHistory';
import {
  storyTopics,
  type SchoolPresence,
  type StoryContext,
  type SurnameTotal,
  type Trait,
} from '../types';

/** With more, what makes someone different stops looking special. */
const MAX_TRAITS = 4;

/** With fewer editions, being in all of them is not a merit. */
const MIN_EDITIONS_TO_BE_PERENNIAL = 4;

/**
 * What only a few people can say, from the most to the least striking. The names and surnames that
 * are new, always there or unique are worked out from the rankings of every edition, which hold all
 * of them, with the same result as the published statistics about it.
 *
 * Each kind is told once at most: the same scene with another name in it is not something new.
 */
export function findTraits(context: StoryContext): Trait[] {
  const { surnames } = context;

  return [
    getNameDebut(context) ?? findFirst(surnames, (surname) => getSurnameDebut(surname, context)),
    findFirst(surnames, (surname) => getOnlySurname(surname, context)),
    findFirst(surnames, (surname) => getSurnamePeak(surname, context)),
    getSchoolEvolution(context),
    getSchoolSurname(context),
    getPerennials(context),
  ]
    .filter((trait) => trait !== null)
    .slice(0, MAX_TRAITS);
}

function findFirst(
  surnames: SurnameTotal[],
  getTrait: (surname: SurnameTotal) => Trait | null
): Trait | null {
  return surnames.map(getTrait).find((trait) => trait !== null) ?? null;
}

const buildMessage = (id: string, title: string, text: string): StoryScene => ({
  id,
  title,
  text,
  content: { type: storyContentTypes.message },
});

/** `counts` has one for each edition. `null` when it was already there before the person. */
function findMyDebut(counts: number[], { editions }: StoryContext) {
  const index = counts.findIndex((count) => count > 0);
  // Before the first edition with data nothing is known
  if (index < 1 || !editions[index].isMine) return null;

  const { year } = editions[index];
  return { count: counts[index], year: String(year), yearOf: toBasqueYear(year) };
}

function getNameDebut(context: StoryContext): Trait | null {
  const { person, editions, nameTotal, t } = context;
  const debut = findMyDebut(
    editions.map(({ count }) => count),
    context
  );
  // Being the only one says more, and the total tells it
  if (!debut || isOnlyMine(nameTotal.count, person)) return null;

  return {
    topic: storyTopics.name,
    isStriking: true,
    scene: buildMessage(
      'nameDebut',
      t('traits.nameDebut', { name: person.name }),
      t('traits.debutText', debut)
    ),
  };
}

function getOnlySurname(
  { key, label, count }: SurnameTotal,
  { person, distinctSurnames, t }: StoryContext
): Trait | null {
  if (!isOnlyMine(count, person)) return null;

  return {
    topic: storyTopics.surnames,
    isStriking: true,
    scene: buildMessage(
      `onlySurname-${key}`,
      t('traits.onlySurname', { surname: label }),
      t('traits.onlySurnameText', { total: distinctSurnames })
    ),
  };
}

function getSurnameDebut(
  { key, label, count, editionCounts }: SurnameTotal,
  context: StoryContext
): Trait | null {
  const debut = findMyDebut(editionCounts, context);
  if (!debut || isOnlyMine(count, context.person)) return null;

  return {
    topic: storyTopics.surnames,
    isStriking: true,
    scene: buildMessage(
      `surnameDebut-${key}`,
      context.t('traits.surnameDebut', { surname: label }),
      context.t('traits.debutText', debut)
    ),
  };
}

/** The best year of a surname was one of the person's. */
function getSurnamePeak(
  { key, label, count, editionCounts }: SurnameTotal,
  { editions, t }: StoryContext
): Trait | null {
  const best = Math.max(...editionCounts);
  const index = editionCounts.indexOf(best);
  const isTied = editionCounts.lastIndexOf(best) !== index;
  if (!hasMeaningfulRank(count) || isTied || !editions[index].isMine) return null;

  const { year } = editions[index];

  return {
    topic: storyTopics.surnames,
    isStriking: true,
    scene: buildMessage(
      `surnamePeak-${key}`,
      t('traits.surnamePeak', { surname: label, year: String(year), yearOf: toBasqueYear(year) }),
      t('traits.surnamePeakText', { count: best })
    ),
  };
}

/** In no other school than the one of the person. */
const isOnlyInOneSchool = (schools: SchoolPresence[]): boolean =>
  schools.filter(({ count }) => count > 0).length === 1;

/** A surname that has never been in any other school, unless the same is told of the name. */
function getSchoolSurname({ person, nameSchools, surnames, t }: StoryContext): Trait | null {
  if (isOnlyInOneSchool(nameSchools)) return null;

  const surname = surnames.find(
    ({ count, schools }) => !isOnlyMine(count, person) && isOnlyInOneSchool(schools)
  );
  if (!surname) return null;

  return {
    topic: storyTopics.school,
    isStriking: false,
    scene: buildMessage(
      `schoolOnlySurname-${surname.key}`,
      t('traits.schoolSurname', { surname: surname.label }),
      t('traits.schoolSurnameText', { school: person.school.canonicalName })
    ),
  };
}

function getSchoolEvolution({
  person,
  editions,
  schoolHistory,
  locale,
  t,
}: StoryContext): Trait | null {
  const change = getSchoolChange(schoolHistory, editions);
  if (!change) return null;

  const { first, last, percentage } = change;
  const hasGrown = percentage > 0;

  return {
    topic: storyTopics.school,
    isStriking: true,
    scene: {
      id: 'schoolEvolution',
      title: t(hasGrown ? 'traits.schoolUp' : 'traits.schoolDown', {
        change: formatPercentage(Math.abs(percentage), locale, 0),
      }),
      text: t('traits.schoolText', {
        school: person.school.canonicalName,
        from: String(first.year),
        fromOf: toBasqueYear(first.year),
        to: String(last.year),
        toOf: toBasqueYear(last.year),
        previous: formatNumber(first.participants, locale),
        current: formatNumber(last.participants, locale),
      }),
      content: {
        type: storyContentTypes.chart,
        variant: chartVariants.bars,
        hasBefore: false,
        hasAfter: false,
        points: [first, last].map(({ year, participants }) => ({
          label: String(year),
          value: participants,
          detail: null,
          status: editionStatuses.complete,
          isHighlighted: person.years.includes(year),
        })),
      },
    },
  };
}

const isPerennial = (counts: number[]): boolean =>
  counts.length >= MIN_EDITIONS_TO_BE_PERENNIAL && counts.every((count) => count > 0);

/** The name and the surnames that are always there, all of them together. */
function getPerennials({ person, editions, surnames, locale, t }: StoryContext): Trait | null {
  const names = isPerennial(editions.map(({ count }) => count)) ? [person.name] : [];
  const perennialSurnames = surnames
    .filter(({ editionCounts }) => isPerennial(editionCounts))
    .map(({ label }) => label);
  const all = [...names, ...perennialSurnames];
  if (all.length === 0) return null;

  const args = { names: formatList(all, locale), count: all.length, total: editions.length };

  return {
    topic: perennialSurnames.length > 0 ? storyTopics.surnames : storyTopics.name,
    isStriking: false,
    scene: buildMessage('perennial', t('traits.perennial', args), t('traits.perennialText', args)),
  };
}
