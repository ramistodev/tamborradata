// Figures verified on the runs published on 2026-12-13 (2008: 2026-10-18; read-only, production
// database, queried on 2026-12-29). Do not recompute: copy values.
// A "story" here is a combination of full name and school with an identified first name. Its scenes
// come from applying the rules of the story to every combination, questions and cards left out.

export const editions = [
  '2008',
  '2011',
  '2012',
  '2013',
  '2014',
  '2015',
  '2016',
  '2017',
  '2018',
  '2019',
  '2020',
  '2022',
  '2023',
  '2024',
  '2025',
  '2026',
] as const;

/** Participants called Aitor in each edition. The Aitor of the article is invented, the name is not. */
export const aitorByEdition = [
  63, 71, 26, 49, 47, 45, 37, 34, 37, 41, 38, 17, 24, 25, 20, 16,
] as const;

export const figures = {
  editions: 16,
  participations: 72612,
  // Participations whose first name could not be told from the surnames
  ambiguous: 280,
  ambiguousPct: 0.4,
  aitor: { total: 590, y2008: 63, y2026: 16, schools: 48, allSchools: 53 },
  names: { distinct: 2802, rare: 2330, once: 945 },
  // With fewer appearances, the story does not tell the position of a name
  minForRank: 15,
  // Names that appear exactly 5 times, with the first and last position they take, and exactly 15
  tiedWith5: { names: 136, first: 863, last: 998 },
  tiedWith15: { names: 20 },
  stories: { total: 40442, shortest: 7, median: 14, longest: 19 },
  // Nobody else has the first name / first name and surnames below `minForRank`
  uniqueName: { stories: 1365, shortest: 7 },
  rareEverything: { stories: 1208, shortest: 10 },
  maxQuestions: 4,
  cards: { min: 4, max: 5 },
} as const;

/** Stories by number of scenes. */
export const scenesDistribution = [
  { label: '7-8', value: 104 },
  { label: '9-10', value: 989 },
  { label: '11-12', value: 5110 },
  { label: '13-14', value: 16997, highlighted: true },
  { label: '15-16', value: 13994 },
  { label: '17-19', value: 3248 },
];
