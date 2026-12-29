// Aggregates of the production database, queried (read-only) on 2026-12-29 over the runs published
// on 2026-12-13 (2008: 2026-10-18). Copy values; do not recompute them.
export const figures = {
  participants: 72612,
  resolved: 72332,
  ambiguous: 280,
  distinctWords: 12547,
  bothRoleWords: 1618,
  schools: 53,
  schoolAliases: 269,
  schoolsWithManyAliases: 49,
  maxAliases: 14,
  editions: 16,
  firstEdition: 2008,
  lastEdition: 2026,
  sourcePages: 811,
  categories: 47,
  yearCategoriesMin: 20,
  yearCategoriesMax: 29,
  globalCategories: 37,
  periods: 17,
  yearPeriods: 16,
  summaries: 390,
  summariesPerLanguage: 130,
  summariesWithSchoolRefs: 30,
  schoolRefsPerLanguage: 71,
  schoolsReferenced: 20,
  repeatedNameKeys: 199,
  repeatedExtraRowsShare: 0.28,
  partialEditionSchools: 25, // 2012, the only incomplete edition
  smallerEditionSchools: 26, // 2022, complete but smaller
  recovered2011Before: 3310,
  recovered2011After: 4521,
  regularSchoolsMin: 40,
  regularSchoolsMax: 45,
  firstPositionWeight: 3,
  orderThreshold: 85,
  secondNameThreshold: 65,
  stableTrendThreshold: 5,
  canarySample: 25,
  canaryFixed: 5,
  canaryRandom: 20,
  canaryDriftPages: 3,
  canaryDriftShare: 10,
  minDiscoveredPages: 20,
  roleWords: 280,
  rolePhrases: 80,
} as const;

export const resolvedShare = (figures.resolved / figures.participants) * 100;
export const ambiguousShare = (figures.ambiguous / figures.participants) * 100;
export const bothRoleShare = (figures.bothRoleWords / figures.distinctWords) * 100;

export const tokenEvidence = {
  aitor: { word: 'Aitor', asName: 1719, asSurname: 29, first: 573, middle: 3, last: 26, total: 602 },
  jose: { word: 'José', asName: 336, asSurname: 36, first: 112, middle: 34, last: 2, total: 148 },
  goikoetxea: {
    word: 'Goikoetxea',
    asName: 0,
    asSurname: 258,
    first: 0,
    middle: 127,
    last: 131,
    total: 258,
  },
  lasa: { word: 'Lasa', asName: 6, asSurname: 272, first: 2, middle: 123, last: 149, total: 274 },
  martin: {
    word: 'Martin',
    asName: 1659,
    asSurname: 1063,
    first: 553,
    middle: 432,
    last: 631,
    total: 1616,
  },
} as const;

export const evidenceRows = [
  tokenEvidence.aitor,
  tokenEvidence.jose,
  tokenEvidence.goikoetxea,
  tokenEvidence.lasa,
  tokenEvidence.martin,
] as const;

interface EvidenceCounts {
  asName: number;
  asSurname: number;
  total: number;
}

const PRIOR_STRENGTH = 2;

function leaning({ asName, asSurname, total }: EvidenceCounts) {
  const weighted = asName + asSurname;
  const denominator = total + PRIOR_STRENGTH;
  const pName = (total * (asName / weighted) + PRIOR_STRENGTH / 2) / denominator;
  const pSurname = (total * (asSurname / weighted) + PRIOR_STRENGTH / 2) / denominator;
  return Math.max(pName, pSurname);
}

const exampleTokens = [
  tokenEvidence.aitor,
  tokenEvidence.jose,
  tokenEvidence.goikoetxea,
  tokenEvidence.lasa,
];

export const exampleConfidence =
  exampleTokens.reduce((sum, row) => sum + leaning(row), 0) / exampleTokens.length;

export const exampleRecord = {
  primaryName: 'Aitor',
  names: ['Aitor', 'José'],
  surnames: ['Goikoetxea', 'Lasa'],
} as const;

export const compoundNames = { two: 2430, three: 27 } as const;

export const variantGroups = [
  {
    name: 'La Salle',
    variants: [
      'La Salle',
      'La Salle 1 Compania',
      'La Salle 2',
      'La Salle 2 Compania',
      'La Salle Compania 1',
      'La Salle Compania 2',
      'La Salle Ikastetxea',
      'Lasalle Compania',
      'Lasalle Compania 1',
      'Lasalle Compania 2',
      'Lasalle Ikastetxea',
      'Salle Ikastetxea',
    ],
  },
  {
    name: 'Karmelo',
    variants: [
      'Carmelo',
      'Carmelo.htm',
      'Colegio Carmelo Ikastetxea',
      'Colegio Nino Jesus',
      'El Carmelo',
      'Karmelo',
      'Karmelo Ikastetxea',
      'Nino Jesus De Praga Karmelo',
      'Scentia Karmelo',
      'Scentia Karmelo Ikastetxea',
      'Scientia Karmelo',
      'Scientia Karmelo Ikastetxea',
    ],
  },
  {
    name: 'Santo Tomas Lizeoa',
    variants: [
      'Santo Tomas Lizeoa',
      'Santo Tomas Lizeoa 2',
      'Santo Tomas Lizeoa 2 Compania',
      'Santo Tomas Lizeoa Compania',
      'Santo Tomas Lizeoa Compania 1',
      'Santo Tomas Lizeoa Compania 2',
      'Santo Tomas Lizeoa Ikastola',
    ],
  },
  {
    name: 'Orixe',
    variants: ['Orixe', 'Orixe Ikastola'],
  },
] as const;
