import 'server-only';
import { unstable_cache } from 'next/cache';
import { isDev } from '@/app/(backend)/core/config/env';
import { NotFoundError, ServerError } from '@/app/(backend)/lib/errors';
import { entityType, statisticCategories } from '@/app/types/statistics';
import { buildNameEditions, findRank } from '../lib/buildNameEditions';
import { buildPerson } from '../lib/buildPerson';
import { buildPublishedStatistics, getStatisticId } from '../lib/buildPublishedStatistics';
import { buildSchoolPresence, findSchool } from '../lib/buildSchoolPresence';
import { hasMeaningfulRank } from '../lib/rules';
import { rankSchoolSizes } from '../lib/schoolHistory';
import { getStoryParticipations } from '../repo/storyParticipant.repo';
import {
  getEntityRanks,
  getEntitySchoolRanks,
  getRanksAround,
  getSchoolSizes,
  getStoryPeriods,
  getStoryStatistics,
} from '../repo/storyStatistics.repo';
import { createStoryTranslator } from '../translations';
import { findStoryYears } from './findStoryYears';
import type {
  NameEdition,
  PublishedStatistics,
  Random,
  SchoolPresence,
  StoryContext,
  StoryParams,
  StoryRankRow,
  Surname,
  SurnameTotal,
} from '../types';

/** More than the letters of any alphabet. */
const INITIALS_DISTANCE = 40;

const ONE_DAY = 24 * 60 * 60;

/** Enough positions around a name for the ranking and to know which ones are tied with it. */
const RANKING_DISTANCE = 40;

/**
 * A published run never changes and its id is part of the cache key, so this can be shared by every
 * story and a new publication is picked up at once. Skipped in development, as the rest of caches.
 */
const getSharedStatistics = isDev
  ? getStoryStatistics
  : unstable_cache(getStoryStatistics, ['story-statistics'], { revalidate: ONE_DAY });

const getSharedSchoolSizes = isDev
  ? getSchoolSizes
  : unstable_cache(getSchoolSizes, ['story-school-sizes'], { revalidate: ONE_DAY });

/** Reads everything a story needs, in as few round trips as the data allows. */
export async function loadStoryContext(
  { locale, ...query }: StoryParams,
  random: Random
): Promise<StoryContext> {
  const [participations, periods] = await Promise.all([
    getStoryParticipations(query),
    getStoryPeriods(),
  ]);

  if (participations.length === 0) {
    throw new NotFoundError('No participant was found for the given name and school');
  }

  const runIds = periods.map(({ published_run_id }) => published_run_id).sort();
  const [years, statistics] = await Promise.all([
    findStoryYears(participations, query),
    getSharedStatistics(runIds),
  ]);
  const person = buildPerson(participations, years);
  const published = buildPublishedStatistics(periods, statistics);
  const global = published.find(({ year }) => year === null);
  const publishedEditions = published.filter(({ year }) => year !== null);
  const mine = publishedEditions.filter(({ year }) => person.years.includes(year!));

  if (!global) throw new ServerError('The global statistics are not published');

  const idOf = (statistics: PublishedStatistics, category: keyof typeof statisticCategories) =>
    getStatisticId(statistics, statisticCategories[category]);

  // With three or more, the split between surnames is not reliable enough to tell anything
  const surnames = person.surnames.length > 2 ? [] : uniqueByKey(person.surnames);
  const allOf = (category: keyof typeof statisticCategories) =>
    published.map((statistics) => idOf(statistics, category));

  const [nameRanks, surnameRanks, sizes, nameSchoolRanks, ...surnameSchoolRanks] =
    await Promise.all([
      // Apart, as every id goes in the address of the request and there is one for each edition
      getEntityRanks(allOf('topNames'), entityType.name, [person.nameKey]),
      getEntityRanks(
        allOf('topSurnames'),
        entityType.surname,
        surnames.map(({ key }) => key)
      ),
      getSharedSchoolSizes(publishedEditions.map((statistics) => idOf(statistics, 'topSchools'))),
      getEntitySchoolRanks(allOf('commonNameBySchool'), entityType.name, person.nameKey),
      ...surnames.map(({ key }) =>
        getEntitySchoolRanks(allOf('commonSurnameBySchool'), entityType.surname, key)
      ),
    ]);

  const editions = buildNameEditions(publishedEditions, nameRanks, person);
  const focus = pickFocus(editions);
  const focusStatistics = mine.find(({ year }) => year === focus.year)!;
  const nameSchools = buildSchoolPresence(
    sizes,
    nameSchoolRanks,
    idOf(global, 'commonNameBySchool')
  );
  const surnameTotals = surnames
    .map((surname, index): SurnameTotal => {
      const standing = findRank(surnameRanks, idOf(global, 'topSurnames'), surname.key);

      return {
        ...surname,
        count: standing?.value ?? 0,
        rank: standing?.rank ?? null,
        // The ranking holds every surname of the edition, so a missing one is a real zero
        editionCounts: publishedEditions.map(
          (edition) => findRank(surnameRanks, idOf(edition, 'topSurnames'), surname.key)?.value ?? 0
        ),
        schools: buildSchoolPresence(
          sizes,
          surnameSchoolRanks[index],
          idOf(global, 'commonSurnameBySchool')
        ),
      };
    })
    .sort((a, b) => b.count - a.count);

  const inMySchool = (schools: SchoolPresence[]) => findSchool(schools, person.schoolId);
  const mySurnameRanks = surnameTotals
    .map(({ schools }) => inMySchool(schools)?.rank ?? null)
    .filter((rank) => rank !== null);

  const nameStanding = findRank(nameRanks, idOf(global, 'topNames'), person.nameKey);
  if (!nameStanding) throw new ServerError('The name is missing from the global statistics');

  const isRareName = !hasMeaningfulRank(nameStanding.value);
  const areRareSurnames =
    surnameTotals.length > 0 && !surnameTotals.some(({ count }) => hasMeaningfulRank(count));
  // Not needed to tell a story, so it does not fail without them
  const getInitials = async (
    category: 'nameInitialDistribution' | 'surnameInitialDistribution',
    isNeeded: boolean
  ) => {
    const statisticId = focusStatistics.statisticIds.get(statisticCategories[category]);
    return isNeeded && statisticId
      ? getRanksAround({ statisticId, rank: 1, distance: INITIALS_DISTANCE })
      : [];
  };

  const [
    nameRanking,
    surnameRanking,
    schoolNameRanking,
    schoolSurnameRanking,
    nameInitials,
    surnameInitials,
  ] = await Promise.all([
    getRanking(idOf(focusStatistics, 'topNames'), focus.rank),
    getRanking(idOf(global, 'topSurnames'), surnameTotals[0]?.rank ?? null),
    getRanking(
      idOf(global, 'commonNameBySchool'),
      inMySchool(nameSchools)?.rank ?? null,
      person.schoolId
    ),
    getRanking(
      idOf(global, 'commonSurnameBySchool'),
      mySurnameRanks.length > 0 ? Math.min(...mySurnameRanks) : null,
      person.schoolId
    ),
    getInitials('nameInitialDistribution', isRareName),
    getInitials('surnameInitialDistribution', areRareSurnames),
  ]);

  return {
    person: { ...person, years: mine.map(({ year }) => year!) },
    locale,
    nameTotal: { count: nameStanding.value, rank: nameStanding.rank },
    distinctNames: global.distinctNames,
    distinctSurnames: global.distinctSurnames,
    editions,
    focus,
    nameRanking,
    nameSchools,
    schoolNameRanking,
    schoolEditions: mine.flatMap((statistics) => {
      const sameName = nameSchoolRanks.find(
        ({ statistic_id, group_school_id }) =>
          statistic_id === idOf(statistics, 'commonNameBySchool') &&
          group_school_id === person.schoolId
      );
      const size = sizes.find(
        ({ statistic_id, school_id }) =>
          statistic_id === idOf(statistics, 'topSchools') && school_id === person.schoolId
      );

      return sameName && size
        ? [
            {
              year: statistics.year!,
              participants: size.value,
              sameName: { count: sameName.value, rank: sameName.rank },
            },
          ]
        : [];
    }),
    schoolHistory: publishedEditions.flatMap((edition) => {
      const size = sizes.find(
        ({ statistic_id, school_id }) =>
          statistic_id === idOf(edition, 'topSchools') && school_id === person.schoolId
      );
      return size ? [{ year: edition.year!, participants: size.value }] : [];
    }),
    focusSchools: rankSchoolSizes(sizes, idOf(focusStatistics, 'topSchools')),
    hasLittleToTell: isRareName || areRareSurnames,
    nameInitials,
    surnameInitials,
    surnames: surnameTotals,
    surnameRanking,
    schoolSurnameRanking,
    isAnonymous: false,
    random,
    t: createStoryTranslator(locale),
  };
}

const uniqueByKey = (surnames: Surname[]): Surname[] =>
  surnames.filter(({ key }, index) => surnames.findIndex((other) => other.key === key) === index);

const getRanking = async (
  statisticId: string,
  rank: number | null,
  schoolId?: string
): Promise<StoryRankRow[]> =>
  rank === null ? [] : getRanksAround({ statisticId, rank, distance: RANKING_DISTANCE, schoolId });

/** The first of the person's editions, better one without schools missing. */
function pickFocus(editions: NameEdition[]): NameEdition {
  const mine = editions.filter(({ isMine }) => isMine);
  const focus = mine.find(({ isPartial }) => !isPartial) ?? mine[0];

  if (!focus) throw new NotFoundError('The editions of the participant are not published');

  return focus;
}
