import { periodKind } from '@/app/types/period.types';
import { statisticCategories, type StatisticCategories } from '@/app/types/statistics';
import type {
  StoryParticipantRow,
  StoryPeriodRow,
  StoryRankRow,
  StorySchoolRankRow,
  StorySchoolSizeRow,
  StoryStatisticRow,
} from '@/app/(backend)/api/participants/story/[locale]/types';

// Real aggregated figures of the development database (2026-12-28). Year 0 is the global period.
const PERIODS =
  '0:72612:72332 2008:4040:4012 2011:4521:4505 2012:2768:2756 2013:4452:4442 2014:4589:4568 2015:4513:4500 2016:4696:4683 2017:4814:4803 2018:4854:4842 2019:4903:4893 2020:4689:4671 2022:2853:2837 2023:5132:5105 2024:5326:5298 2025:5155:5132 2026:5307:5285';

const split = (rows: string) => rows.split(' ').map((row) => row.split(':'));

export const statisticId = (category: StatisticCategories, year: number) => `${category}-${year}`;

export const storyPeriods: StoryPeriodRow[] = split(PERIODS).map(([year]) => ({
  published_run_id: `run-${year}`,
  kind: year === '0' ? periodKind.global : periodKind.year,
  start_year: year === '0' ? null : Number(year),
}));

export const storyStatistics: StoryStatisticRow[] = split(PERIODS).flatMap(
  ([year, participants, names]) => {
    const row = (category: StatisticCategories, values: Record<string, number> = {}) => ({
      id: statisticId(category, Number(year)),
      run_id: `run-${year}`,
      category,
      statistic_values: Object.entries(values).map(([metric_key, value_numeric]) => ({
        metric_key,
        value_numeric,
      })),
    });

    return [
      row(statisticCategories.totalParticipants, { participant_count: Number(participants) }),
      row(statisticCategories.namesDiversity, {
        observation_count: Number(names),
        distinct_count: 2802,
      }),
      row(statisticCategories.surnamesDiversity, { distinct_count: 9848 }),
      row(statisticCategories.topNames),
      row(statisticCategories.topSurnames),
      row(statisticCategories.topSchools),
      row(statisticCategories.commonNameBySchool),
      row(statisticCategories.commonSurnameBySchool),
    ];
  }
);

/** `rows` is a list of `year:rank:value`. */
export const ranksOf = (
  category: StatisticCategories,
  entityKey: string,
  rows: string
): StoryRankRow[] =>
  split(rows).map(([year, rank, value]) => ({
    statistic_id: statisticId(category, Number(year)),
    entity_key: entityKey,
    entity_label: entityKey,
    rank: Number(rank),
    value: Number(value),
  }));

/** `rows` is a list of `rank:label:value`. */
export const rankingOf = (id: string, rows: string): StoryRankRow[] =>
  split(rows).map(([rank, label, value]) => ({
    statistic_id: id,
    entity_key: label.toLowerCase(),
    entity_label: label,
    rank: Number(rank),
    value: Number(value),
  }));

/** `rows` is a list of `year:rank:value`, year 0 for the global period. */
const schoolRanksOf = (
  category: StatisticCategories,
  entityKey: string,
  school: string,
  rows: string
): StorySchoolRankRow[] =>
  ranksOf(category, entityKey, rows).map((row) => ({ ...row, group_school_id: `id-${school}` }));

const SCHOOL_YEARS: Record<string, number[]> = {
  Santo: [2016, 2017, 2018, 2019],
  Amara: [2016, 2017, 2018, 2019, 2025],
  Lanceros: [2012, 2013, 2014],
  Aiete: [2024, 2025],
  Zuhaizti: [2017, 2018, 2019],
  Ikasbide: [2017, 2018, 2019, 2020],
  Jakintza: [2018, 2019, 2020, 2022],
};

/** Made up: seven schools with 215 participants each. */
export const schoolSizes: StorySchoolSizeRow[] = Object.entries(SCHOOL_YEARS).flatMap(
  ([school, years]) =>
    years.map((year) => ({
      statistic_id: statisticId(statisticCategories.topSchools, year),
      school_id: `id-${school}`,
      value: 215,
      school: { canonical_name: school },
    }))
);

const participation = (
  year: number,
  name: string,
  surnames: string[],
  school: string
): StoryParticipantRow => ({
  year,
  school: { id: `id-${school}`, canonical_name: school, school_key: school.toLowerCase() },
  resolution: {
    primary_name: name,
    primary_name_key: name.toLowerCase(),
    name_keys: name.toLowerCase().split(' '),
    surnames,
    surname_keys: surnames.map((surname) => surname.toLowerCase()),
  },
});

export interface StoryProfile {
  participations: StoryParticipantRow[];
  ranks: StoryRankRow[];
  schoolRanks: StorySchoolRankRow[];
  nameRanking: StoryRankRow[];
  surnameRanking: StoryRankRow[];
  schoolNameRanking: StoryRankRow[];
  schoolSurnameRanking: StoryRankRow[];
}

const { topNames, topSurnames, commonNameBySchool, commonSurnameBySchool } = statisticCategories;

/** Two editions and two surnames. */
export const twoEditions: StoryProfile = {
  participations: [2019, 2018].map((year) =>
    participation(year, 'Julen', ['Ramos', 'Arruti'], 'Santo')
  ),
  ranks: [
    ...ranksOf(
      topNames,
      'julen',
      '0:18:763 2008:18:48 2011:16:52 2012:16:34 2013:12:57 2014:15:58 2015:19:53 2016:24:45 2017:23:49 2018:18:52 2019:30:39 2020:23:41 2022:19:27 2023:16:51 2024:16:52 2025:12:58 2026:19:47'
    ),
    ...ranksOf(topSurnames, 'ramos', '0:34:277 2008:90:3 2018:33:18 2019:24:22'),
    ...ranksOf(topSurnames, 'arruti', '0:51:205 2008:95:2 2018:83:11 2019:67:13'),
  ],
  schoolRanks: [
    ...schoolRanksOf(commonNameBySchool, 'julen', 'Santo', '0:4:12 2016:9:3 2018:13:4 2019:9:5'),
    ...schoolRanksOf(commonNameBySchool, 'julen', 'Amara', '0:2:20 2016:3:5 2017:4:5 2018:3:10'),
    ...schoolRanksOf(commonNameBySchool, 'julen', 'Lanceros', '0:9:3 2012:9:3'),
    ...schoolRanksOf(commonNameBySchool, 'julen', 'Aiete', '0:9:4 2024:9:2 2025:9:2'),
    ...schoolRanksOf(commonNameBySchool, 'julen', 'Zuhaizti', '0:9:2 2017:9:2'),
    ...schoolRanksOf(commonNameBySchool, 'julen', 'Ikasbide', '0:9:2 2017:9:1 2018:9:1'),
    ...schoolRanksOf(commonSurnameBySchool, 'ramos', 'Santo', '0:7:6 2018:9:3 2019:9:3'),
    ...schoolRanksOf(commonSurnameBySchool, 'arruti', 'Santo', '0:40:2 2018:40:1 2019:40:1'),
    ...schoolRanksOf(commonSurnameBySchool, 'arruti', 'Amara', '0:40:1 2018:40:1'),
  ],
  nameRanking: rankingOf(
    statisticId(topNames, 2018),
    '12:Paula:61 13:Maddi:58 14:Maria:57 15:Naroa:55 16:Mikel:53 17:Pablo:53 18:Julen:52 19:Sara:52 20:Inigo:50 21:Asier:49 22:Uxue:49 23:Irati:48 24:Oier:48 25:Aimar:45 26:Eneko:44 27:Telmo:42 28:Xabier:41'
  ),
  surnameRanking: rankingOf(statisticId(topSurnames, 0), '33:Lasa:280 34:Ramos:277 35:Ruiz:270'),
  schoolNameRanking: rankingOf(
    statisticId(commonNameBySchool, 0),
    '1:Ane:20 2:Jon:18 3:Maddi:14 4:Julen:12 5:Mikel:11 6:Irati:9'
  ),
  schoolSurnameRanking: rankingOf(
    statisticId(commonSurnameBySchool, 0),
    '6:Lasa:7 7:Ramos:6 8:Ruiz:5'
  ),
};

/** One edition and a single surname, which is the most common one. */
export const oneEdition: StoryProfile = {
  participations: [participation(2025, 'Martina', ['Garcia'], 'Amara')],
  ranks: [
    ...ranksOf(
      topNames,
      'martina',
      '0:49:356 2008:511:1 2011:576:1 2012:459:1 2013:617:1 2014:239:3 2015:318:2 2016:208:4 2017:103:12 2018:81:15 2019:60:22 2020:47:26 2022:15:29 2023:12:59 2024:12:56 2025:10:62 2026:11:62'
    ),
    ...ranksOf(topSurnames, 'garcia', '0:1:2626 2008:1:100 2025:1:196'),
  ],
  schoolRanks: [
    ...schoolRanksOf(commonNameBySchool, 'martina', 'Amara', '0:8:4 2025:8:4'),
    ...schoolRanksOf(commonSurnameBySchool, 'garcia', 'Amara', '0:1:30 2018:1:15 2025:1:15'),
  ],
  nameRanking: rankingOf(
    statisticId(topNames, 2025),
    '4:Maddi:85 5:Nahia:76 6:Ander:67 7:Telmo:66 8:Paula:64 9:Sara:63 10:Martina:62 11:June:61 12:Julen:58 13:Irati:57 14:Martin:56 15:Lucia:51'
  ),
  surnameRanking: rankingOf(
    statisticId(topSurnames, 2025),
    '1:Garcia:196 2:Gonzalez:139 3:Rodriguez:121 4:Perez:115 5:Martinez:112 6:Sanchez:109'
  ),
  schoolNameRanking: [],
  schoolSurnameRanking: rankingOf(statisticId(commonSurnameBySchool, 0), '1:Garcia:30 2:Perez:12'),
};

/** Made up: a name seen once, in a partial edition, with a rare surname. */
export const rareName: StoryProfile = {
  participations: [participation(2012, 'Zuriñe', ['Olalde'], 'Lanceros')],
  ranks: [
    ...ranksOf(topNames, 'zuriñe', '0:900:1 2012:450:1'),
    ...ranksOf(topSurnames, 'olalde', '0:1500:2 2008:700:1 2012:700:1'),
  ],
  schoolRanks: [
    ...schoolRanksOf(commonNameBySchool, 'zuriñe', 'Lanceros', '0:20:1 2012:20:1'),
    ...schoolRanksOf(commonSurnameBySchool, 'olalde', 'Lanceros', '0:60:1 2012:60:1'),
  ],
  nameRanking: rankingOf(statisticId(topNames, 2012), '450:Zurine:1'),
  surnameRanking: rankingOf(statisticId(topSurnames, 2012), '700:Olalde:1'),
  schoolNameRanking: [],
  schoolSurnameRanking: [],
};
