/** How the search answers when the full name of a sample person is typed. */
export const searchResult = {
  /** The full name is in every edition. */
  onlyExact: 'onlyExact',
  /** The full name is in some editions, and a shorter or longer spelling in others. */
  exactAndCompatible: 'exactAndCompatible',
  /** The second surname is missing from every edition, so there is no exact match. */
  onlyCompatible: 'onlyCompatible',
} as const;

export type SearchResult = (typeof searchResult)[keyof typeof searchResult];

interface Spelling {
  names: string[];
  surnames: string[];
  years: number[];
}

export interface SamplePerson {
  /** What to type in the search. */
  search: string;
  schoolKey: string;
  result: SearchResult;
  spellings: Spelling[];
}

type FullName = readonly [name: string, firstSurname: string, secondSurname: string];

const school = {
  aldapeta: 'aldapeta maria',
  ikasbide: 'ikasbide',
  lizeoa: 'santo tomas lizeoa',
  maryWard: 'mary ward',
  mundaiz: 'sagrado corazon mundaiz',
  zurriola: 'zurriola',
} as const;

type SchoolKey = (typeof school)[keyof typeof school];

const onlyExact = (
  [name, first, second]: FullName,
  schoolKey: SchoolKey,
  years: number[]
): SamplePerson => ({
  search: `${name} ${first} ${second}`,
  schoolKey,
  result: searchResult.onlyExact,
  spellings: [{ names: [name], surnames: [first, second], years }],
});

const exactAndIncomplete = (
  [name, first, second]: FullName,
  schoolKey: SchoolKey,
  { incomplete, complete }: { incomplete: number[]; complete: number[] }
): SamplePerson => ({
  search: `${name} ${first} ${second}`,
  schoolKey,
  result: searchResult.exactAndCompatible,
  spellings: [
    { names: [name], surnames: [first], years: incomplete },
    { names: [name], surnames: [first, second], years: complete },
  ],
});

const onlyIncomplete = (
  [name, first, second]: FullName,
  schoolKey: SchoolKey,
  years: number[]
): SamplePerson => ({
  search: `${name} ${first} ${second}`,
  schoolKey,
  result: searchResult.onlyCompatible,
  spellings: [{ names: [name], surnames: [first], years }],
});

/**
 * Invented people. Their names and surnames do exist in the statistics of their school in those
 * editions, so the story has something to tell, but nobody real has that name and first surname.
 * The export checks it.
 */
export const samplePeople: readonly SamplePerson[] = [
  onlyExact(['Uxue', 'Alústiza', 'Odriozola'], school.lizeoa, [2016, 2017, 2018, 2019, 2020, 2022]),
  onlyExact(['Naroa', 'Zubillaga', 'Muñoz'], school.lizeoa, [2016, 2017, 2018]),
  onlyExact(['Inés', 'Álvarez', 'García'], school.aldapeta, [2017, 2018, 2019, 2020, 2022, 2023]),
  onlyExact(['Nicolás', 'Vega', 'Uranga'], school.aldapeta, [2017, 2018]),
  onlyExact(['Lucía', 'Macías', 'Rodrigo'], school.mundaiz, [2018, 2019, 2020, 2022, 2023]),
  onlyExact(['Beñat', 'Hernández', 'Rodríguez'], school.zurriola, [2016, 2017, 2018, 2019, 2020]),
  onlyExact(['Malen', 'Martínez', 'Arocena'], school.zurriola, [2022, 2023, 2024]),
  onlyExact(['Enara', 'Etxebeste', 'González'], school.ikasbide, [2022, 2023, 2024, 2025, 2026]),
  onlyExact(['Sua', 'González', 'Fernández'], school.ikasbide, [2023, 2024, 2025]),
  onlyExact(['Clara', 'Martín', 'Ruiz'], school.maryWard, [2017, 2018, 2019, 2020, 2022]),

  exactAndIncomplete(['Telmo', 'Peña', 'Gómez'], school.lizeoa, {
    incomplete: [2023, 2024],
    complete: [2025, 2026],
  }),
  exactAndIncomplete(['Julia', 'Atorrasagasti', 'Rodríguez'], school.aldapeta, {
    incomplete: [2022, 2023],
    complete: [2024, 2025, 2026],
  }),
  exactAndIncomplete(['Hugo', 'Unzueta', 'Pérez'], school.aldapeta, {
    incomplete: [2017],
    complete: [2018, 2019, 2020],
  }),
  exactAndIncomplete(['Erik', 'Delgado', 'Pérez'], school.mundaiz, {
    incomplete: [2017, 2018, 2019],
    complete: [2020, 2022, 2023],
  }),
  exactAndIncomplete(['Nahia', 'Puente', 'Mendiola'], school.mundaiz, {
    incomplete: [2023],
    complete: [2024, 2025, 2026],
  }),
  exactAndIncomplete(['Aimar', 'Ortiz', 'Pérez'], school.zurriola, {
    incomplete: [2018, 2019],
    complete: [2020, 2022, 2023],
  }),
  exactAndIncomplete(['Itsaso', 'Oyarzabal', 'Aizpurua'], school.zurriola, {
    incomplete: [2016, 2017],
    complete: [2018, 2019],
  }),
  exactAndIncomplete(['Udane', 'Murillo', 'Domínguez'], school.ikasbide, {
    incomplete: [2018, 2019],
    complete: [2020, 2022, 2023, 2024],
  }),
  exactAndIncomplete(['Daniela', 'Urrutia', 'Díaz'], school.maryWard, {
    incomplete: [2020, 2022],
    complete: [2023, 2024, 2025, 2026],
  }),
  // The same person with and without the second given name: the story joins both spellings
  {
    search: 'Juan Prieto Alonso',
    schoolKey: school.maryWard,
    result: searchResult.exactAndCompatible,
    spellings: [
      { names: ['Juan'], surnames: ['Prieto', 'Alonso'], years: [2020, 2022] },
      { names: ['Juan', 'Pablo'], surnames: ['Prieto', 'Alonso'], years: [2023, 2024] },
    ],
  },

  onlyIncomplete(['Ibai', 'Etxeberria', 'López'], school.lizeoa, [2016, 2017, 2018, 2019, 2020]),
  onlyIncomplete(['Galder', 'Suarez', 'González'], school.lizeoa, [2020, 2022, 2023]),
  onlyIncomplete(['Carlota', 'Iriarte', 'Zubizarreta'], school.aldapeta, [2020, 2022, 2023, 2024]),
  onlyIncomplete(['Jon', 'Gaztelu', 'Hernández'], school.mundaiz, [2018, 2019]),
  onlyIncomplete(['Oskitz', 'Niño', 'Fernández'], school.mundaiz, [2019, 2020, 2022]),
  onlyIncomplete(['Izaro', 'Manzano', 'García'], school.zurriola, [2017, 2018, 2019, 2020]),
  onlyIncomplete(['Oier', 'Hermoso', 'Fernández'], school.ikasbide, [2017, 2018, 2019, 2020]),
  onlyIncomplete(['Laia', 'Dorronsoro', 'Pérez'], school.ikasbide, [2022, 2023, 2024, 2025]),
  onlyIncomplete(['Nora', 'San Sebastián', 'Pérez'], school.maryWard, [2016, 2017, 2018]),
  onlyIncomplete(['Sara', 'Zapirain', 'Caballero'], school.maryWard, [2022, 2023, 2024, 2025]),
];
