import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchParticipants } from '@/app/(backend)/api/participants/repo/participants.repo';
import { getStoryParticipations } from '@/app/(backend)/api/participants/story/[locale]/repo/storyParticipant.repo';
import {
  getEntityRanks,
  getEntitySchoolRanks,
  getRanksAround,
  getSchoolSizes,
  getStoryPeriods,
  getStoryStatistics,
} from '@/app/(backend)/api/participants/story/[locale]/repo/storyStatistics.repo';
import { storyService } from '@/app/(backend)/api/participants/story/[locale]/services/story.service';
import { NotFoundError, ServerError } from '@/app/(backend)/lib/errors';
import {
  cardArtTypes,
  questionInputTypes,
  storyContentTypes,
  type CardId,
  type StoryCard,
  type StoryQuestion,
  type StoryResponse,
} from '@/app/types/api/story.types';
import { locale as locales } from '@/app/types/locale';
import { statisticCategories } from '@/app/types/statistics';
import { makeParticipantRow } from '@/test/fixtures/dbRows';
import {
  oneEdition,
  ranksOf,
  rareName,
  schoolSizes,
  storyPeriods,
  storyStatistics,
  twoEditions,
  type StoryProfile,
} from '@/test/fixtures/story';

vi.mock('next/cache', async () => (await import('@/test/helpers/nextCacheMock')).nextCacheModule());
vi.mock('@/app/(backend)/api/participants/repo/participants.repo', () => ({
  fetchParticipants: vi.fn(),
}));
vi.mock('@/app/(backend)/api/participants/story/[locale]/repo/storyParticipant.repo', () => ({
  getStoryParticipations: vi.fn(),
}));
vi.mock('@/app/(backend)/api/participants/story/[locale]/repo/storyStatistics.repo', () => ({
  getEntityRanks: vi.fn(),
  getRanksAround: vi.fn(),
  getEntitySchoolRanks: vi.fn(),
  getSchoolSizes: vi.fn(),
  getStoryPeriods: vi.fn(),
  getStoryStatistics: vi.fn(),
}));

const params = {
  nameKey: 'julen ramos arruti',
  schoolKey: 'school',
  includePossible: false,
  locale: 'es',
} as const;

function mockProfile(profile: StoryProfile) {
  vi.mocked(getStoryParticipations).mockResolvedValue(profile.participations);
  vi.mocked(getEntityRanks).mockResolvedValue(profile.ranks);
  vi.mocked(getEntitySchoolRanks).mockImplementation(async (_, __, entityKey) =>
    profile.schoolRanks.filter(({ entity_key }) => entity_key === entityKey)
  );
  vi.mocked(getRanksAround).mockImplementation(async ({ statisticId: id }) => {
    if (id.startsWith('commonNameBySchool')) return profile.schoolNameRanking;
    if (id.startsWith('commonSurnameBySchool')) return profile.schoolSurnameRanking;
    return id.startsWith('topNames') ? profile.nameRanking : profile.surnameRanking;
  });
}

/** Small seeded generator, so a failing story can be reproduced. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const sceneOf = (story: StoryResponse, id: string) => {
  const scene = story.scenes.find((item) => item.id === id);
  if (!scene) throw new Error(`Scene ${id} not found`);
  return scene;
};

const cardOf = (cards: StoryCard[], id: CardId) => {
  const card = cards.find((item) => item.id === id);
  if (!card) throw new Error(`Card ${id} not found`);
  return card;
};

const questionsOf = ({ scenes }: StoryResponse) =>
  scenes
    .map(({ content }) => content)
    .filter((content): content is StoryQuestion => content.type === storyContentTypes.question);

beforeEach(() => {
  vi.mocked(getStoryPeriods).mockResolvedValue(storyPeriods);
  vi.mocked(getStoryStatistics).mockResolvedValue(storyStatistics);
  vi.mocked(getSchoolSizes).mockResolvedValue(schoolSizes);
  // The same person is not written in any other way
  vi.mocked(fetchParticipants).mockResolvedValue([]);
});

describe('storyService', () => {
  it('tells the change of a name between two editions', async () => {
    mockProfile(twoEditions);
    const story = await storyService(params, seeded(1));

    expect(story.person).toEqual({
      name: 'Julen',
      surnames: ['Ramos', 'Arruti'],
      school: { canonicalName: 'Santo', schoolKey: 'santo' },
      years: [2018, 2019],
    });
    expect(sceneOf(story, 'nameTotal').content).toMatchObject({ value: 763 });
    expect(sceneOf(story, 'nameChange')).toMatchObject({
      title: 'Tu nombre cayó al puesto 30',
      content: { value: 30, previous: 18, trend: 'down' },
    });
    expect(sceneOf(story, 'nameChange').text).toMatch(/el 1,07\s% .* el 0,80\s%, un 25,8\s% menos/);
    expect(sceneOf(story, 'schoolChange')).toMatchObject({
      text: 'En Santo hubo 4 personas llamadas Julen en 2018 y 5 en 2019.',
      content: { value: 5, previous: 4, trend: 'up' },
    });
    expect(sceneOf(story, 'schoolCount').content).toMatchObject({ total: 215, highlighted: 5 });
    expect(sceneOf(story, 'surnames')).toMatchObject({
      title: 'Ramos aparece más veces',
      content: { points: [{ value: 277, isHighlighted: true }, { value: 205 }] },
    });
  });

  it('keeps years without data apart from zeros and marks partial editions', async () => {
    mockProfile(twoEditions);
    const { content } = sceneOf(await storyService(params, seeded(1)), 'nameEvolution');

    if (content.type !== storyContentTypes.chart) throw new Error('Not a chart');
    const byYear = Object.fromEntries(content.points.map((point) => [point.label, point]));

    expect(content.points.map(({ label }) => label)).toEqual(
      Array.from({ length: 12 }, (_, index) => String(2013 + index))
    );
    expect(byYear['2021']).toMatchObject({ value: null, detail: null, status: 'noData' });
    expect(byYear['2022']).toMatchObject({ status: 'partial' });
    expect(byYear['2018']).toMatchObject({ value: 1.07, status: 'complete', isHighlighted: true });
  });

  it('shows a real zero in an edition without the name', async () => {
    mockProfile({
      ...twoEditions,
      ranks: twoEditions.ranks.filter((r) => r.statistic_id !== 'topNames-2015'),
    });
    const { content } = sceneOf(await storyService(params, seeded(1)), 'nameEvolution');

    expect(content).toMatchObject({
      points: expect.arrayContaining([
        expect.objectContaining({ label: '2015', value: 0, detail: 'Nadie se llamaba así' }),
      ]),
    });
  });

  it('tells a story with a single edition and a single surname', async () => {
    mockProfile(oneEdition);
    const story = await storyService(params, seeded(1));

    expect(story.scenes.some(({ id }) => id === 'nameChange' || id === 'schoolChange')).toBe(false);
    expect(sceneOf(story, 'nameRank').title).toBe('Martina, puesto 10');
    expect(sceneOf(story, 'surnameRank').title).toBe('Garcia, puesto 1');
    expect(questionsOf(story).length).toBeGreaterThan(1);
  });

  it('asks nothing about a rare name and does not give it a position', async () => {
    mockProfile(rareName);
    const story = await storyService(params, seeded(1));

    expect(questionsOf(story)).toEqual([]);
    expect(story.scenes.map(({ id }) => id)).toEqual([
      'intro',
      'editions',
      'nameTotal',
      'surnameCount',
      'schoolCount',
      'schoolSurname',
      'nameSchools',
    ]);
  });

  it.each([
    ['two editions', twoEditions],
    ['one edition', oneEdition],
    ['rare name', rareName],
  ])('keeps every random story valid in the three languages: %s', async (_, profile) => {
    mockProfile(profile);

    for (let seed = 0; seed < 150; seed++) {
      const story = await storyService(
        { ...params, locale: Object.values(locales)[seed % 3] },
        seeded(seed)
      );
      const types = story.scenes.map(({ content }) => content.type);

      expect(questionsOf(story).length).toBeLessThanOrEqual(4);
      types.forEach((type, index) => {
        if (index > 0) expect([type, types[index - 1]]).not.toEqual(['question', 'question']);
      });
      // A missing translation or argument would leave its key or its placeholder in the text
      expect(JSON.stringify(story)).not.toMatch(/[{]\w+[}]|"(?:name\w+|schools?|surnames|card)\./);

      for (const { answer, input } of questionsOf(story)) {
        if (input.type === questionInputTypes.range) {
          expect(input.min).toBeGreaterThanOrEqual(1);
          expect(Number(answer)).toBeGreaterThanOrEqual(input.min);
          expect(Number(answer)).toBeLessThanOrEqual(input.max);
          // The slider must not start on a correct answer
          expect(Math.abs(Number(answer) - input.start)).toBeGreaterThan(input.margin);
        }
        if (input.type === questionInputTypes.options || input.type === questionInputTypes.versus) {
          const values = input.options.map(({ value }) => value);
          expect(values).toContain(answer);
          expect(new Set(values).size).toBe(values.length);
        }
        if (input.type === questionInputTypes.timeline) {
          expect(input.years).toContain(Number(answer));
        }
      }
    }
  });

  it('starts with the topic that stands out and ends with the rest of schools', async () => {
    mockProfile(twoEditions);
    const { scenes } = await storyService(params, seeded(1));

    expect(scenes.filter(({ content }) => content.type !== 'question').map(({ id }) => id)).toEqual(
      [
        'intro',
        'editions',
        'surnamePeak-ramos',
        'surnames',
        'surnameRank',
        'nameTotal',
        'nameRank',
        'nameChange',
        'nameEvolution',
        'perennial',
        'schoolChange',
        'schoolCount',
        'schoolName',
        'schoolSurname',
        'schoolSize',
        'schoolOnlySurname-ramos',
        'nameSchools',
        'topSchools',
      ]
    );
  });

  it('does not tell the position of the name before asking for it', async () => {
    mockProfile(twoEditions);
    const story = await storyService(params, seeded(1));

    expect(sceneOf(story, 'nameTotal').text).toBe('Y eso que hay 2.802 nombres distintos.');
    expect(sceneOf(story, 'nameRank').text).toBe(
      'Así quedó tu nombre en 2018. Sumando todas las ediciones, es el 18 que más se repite.'
    );
  });

  it('calls a name common in a school by how many editions it appears in', async () => {
    mockProfile(twoEditions);
    const story = await storyService(params, seeded(1));

    // Regular in Santo 3/4, Amara 3/5 and Ikasbide 2/4. Not in Lanceros 1/3, Zuhaizti 1/3, nor in
    // Aiete 2/2, which has too few editions. Never in Jakintza
    expect(sceneOf(story, 'nameSchools')).toMatchObject({
      title: 'Julen ha salido en 6 colegios, pero solo suele salir en 3',
      content: { groups: [{ value: 3 }, { value: 3 }, { value: 1 }] },
    });
    expect(sceneOf(story, 'schoolName')).toMatchObject({ title: 'Julen, puesto 4 en tu colegio' });
    expect(sceneOf(story, 'topSchools')).toMatchObject({
      title: 'Tu colegio es territorio Julen',
      text: 'Solo en Amara ha salido más veces tu nombre.',
      content: {
        rows: [
          { rank: 1, label: 'Amara', value: 20 },
          { rank: 2, label: 'Santo', value: 12, isMine: true },
          { rank: 3, label: 'Aiete' },
          { rank: 4, label: 'Lanceros' },
          { rank: 5, label: 'Ikasbide' },
        ],
      },
    });
  });

  it('signs every card with the whole name, the school and the years', async () => {
    mockProfile(twoEditions);
    const { cards } = await storyService(params, seeded(1));

    expect(cards.map(({ id }) => id)).toEqual([
      'evolution',
      'schools',
      'surnames',
      'edition',
      'complete',
    ]);
    for (const { signature } of cards) {
      expect(signature).toEqual({ parts: ['Julen Ramos Arruti', 'Santo'], years: '2018 · 2019' });
    }
    expect(cardOf(cards, 'complete').art).toMatchObject({ lines: ['Julen', 'Ramos', 'Arruti'] });
  });

  it.each([
    ['two editions', twoEditions],
    ['one edition', oneEdition],
    ['rare name', rareName],
  ])('gives away two things at most on an anonymous card: %s', async (_, profile) => {
    mockProfile(profile);
    const [{ school, resolution }] = profile.participations;
    const [surname, secondSurname] = resolution.surnames;

    for (const locale of Object.values(locales)) {
      const { cards, anonymousCards } = await storyService({ ...params, locale }, seeded(1));
      expect(anonymousCards.map(({ id }) => id)).toEqual(cards.map(({ id }) => id));

      for (const { id, ...card } of anonymousCards) {
        // The schools of the drawing are the ones of the name, and one of them is the person's
        const text = JSON.stringify(card);
        const told = [resolution.primary_name, surname, school.canonical_name].filter((item) =>
          text.includes(item)
        );
        expect(told.length, `${id} in ${locale}`).toBeLessThanOrEqual(2);
        if (secondSurname) expect(text).not.toContain(secondSurname);
      }
    }
  });

  describe('editions written in another way', () => {
    const row = (year: number, name: string, names: string[], surnames: string[]) =>
      makeParticipantRow({
        year,
        name,
        name_key: name.toLowerCase(),
        resolution: { name_keys: names, surname_keys: surnames },
      });
    const mine = [2018, 2019].map((year) =>
      row(year, 'Julen Ramos Arruti', ['julen'], ['ramos', 'arruti'])
    );

    it('joins the ones with one given name more', async () => {
      mockProfile(twoEditions);
      vi.mocked(fetchParticipants).mockResolvedValue([
        ...mine,
        row(2022, 'Julen Ander Ramos Arruti', ['julen', 'ander'], ['ramos', 'arruti']),
      ]);

      const { person, cards } = await storyService(params, seeded(1));
      expect(person.years).toEqual([2018, 2019, 2022]);
      expect(cards[0].signature.years).toBe('2018 · 2019 · 2022');
    });

    it.each([
      [true, [2018, 2019, 2022]],
      [false, [2018, 2019]],
    ])(
      'counts the ones without the second surname when told: %s',
      async (includePossible, years) => {
        mockProfile(twoEditions);
        vi.mocked(fetchParticipants).mockResolvedValue([
          ...mine,
          row(2022, 'Julen Ramos', ['julen'], ['ramos']),
        ]);

        const { person } = await storyService({ ...params, includePossible }, seeded(1));
        expect(person.years).toEqual(years);
      }
    );

    it('does not believe the user when it could be someone else', async () => {
      mockProfile(twoEditions);
      vi.mocked(fetchParticipants).mockResolvedValue([
        ...mine,
        row(2022, 'Julen Ramos', ['julen'], ['ramos']),
        row(2020, 'Julen Ramos Lasa', ['julen'], ['ramos', 'lasa']),
      ]);

      const { person } = await storyService({ ...params, includePossible: true }, seeded(1));
      expect(person.years).toEqual([2018, 2019]);
    });
  });

  it('starts with what makes the person different', async () => {
    // Nobody was called Julen before their first edition, and Arruti is only theirs
    const isBefore = (id: string) => /-20(08|1[1-7])$/.test(id);
    mockProfile({
      ...twoEditions,
      ranks: twoEditions.ranks
        .filter(({ statistic_id, entity_key }) => entity_key !== 'julen' || !isBefore(statistic_id))
        .map((rank) =>
          rank.entity_key === 'arruti'
            ? { ...rank, value: rank.statistic_id.endsWith('-0') ? 2 : 1 }
            : rank
        ),
    });
    const story = await storyService(params, seeded(1));
    const ids = story.scenes.map(({ id }) => id);

    expect(ids.indexOf('nameDebut')).toBeLessThan(ids.indexOf('nameTotal'));
    expect(sceneOf(story, 'nameDebut')).toMatchObject({
      title: 'Contigo se estrenó el nombre Julen',
      text: expect.stringContaining('hasta 2018'),
    });
    expect(ids).toContain('onlySurname-arruti');
    // It would be the answer
    expect(ids).not.toContain('surnamesQuestion');
  });

  it('tells once what the name and the surnames have in common', async () => {
    const years = storyPeriods.map(({ start_year }) => start_year ?? 0);
    const ramos = years.map((year) => `${year}:30:${{ 0: 400, 2019: 30 }[year] ?? 25}`).join(' ');
    mockProfile({
      ...twoEditions,
      ranks: [
        ...twoEditions.ranks.filter(({ entity_key }) => entity_key !== 'ramos'),
        ...ranksOf(statisticCategories.topSurnames, 'ramos', ramos),
      ],
    });
    const story = await storyService(params, seeded(1));
    const ids = story.scenes.map(({ id }) => id.split('-')[0]);

    expect(sceneOf(story, 'perennial').title).toBe('Julen y Ramos nunca fallan');
    expect(sceneOf(story, 'surnamePeak-ramos').title).toBe('2019 fue el gran año de Ramos');
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('starts with the surname when it is the most striking thing', async () => {
    mockProfile({
      ...twoEditions,
      ranks: twoEditions.ranks.map((rank) =>
        rank.entity_key === 'arruti'
          ? { ...rank, value: rank.statistic_id.endsWith('-0') ? 2 : 1 }
          : rank
      ),
    });
    const ids = (await storyService(params, seeded(1))).scenes.map(({ id }) => id);

    expect(ids.indexOf('onlySurname-arruti')).toBeLessThan(ids.indexOf('nameTotal'));
  });

  it('marks what belongs to the person on every card', async () => {
    mockProfile(twoEditions);
    const { cards } = await storyService(params, seeded(1));
    const evolution = cardOf(cards, 'evolution');
    const schools = cardOf(cards, 'schools');
    const surnames = cardOf(cards, 'surnames');
    const complete = cardOf(cards, 'complete');

    if (evolution.art.type !== cardArtTypes.skyline) throw new Error('Not a skyline');
    expect(evolution.headline).toBe('En 2018 éramos 52 Julen');
    expect(evolution.art.points.filter(({ isMine }) => isMine).map(({ year }) => year)).toEqual([
      2018, 2019,
    ]);

    expect(evolution.facts).toEqual([
      { label: 'Puesto en 2018', value: '18' },
      { label: 'El año más Julen', value: '2013' },
      { label: 'Julen en 2019', value: '39' },
      { label: 'Puesto en 2019', value: expect.any(String) },
      { label: 'Puesto de Julen', value: '18' },
      { label: 'Julen en total', value: '763' },
    ]);

    if (schools.art.type !== cardArtTypes.drums) throw new Error('Not the schools');
    expect(schools.headline).toMatch(/^Mi colegio es el número \d en Julen$/);
    expect(schools.art.rows.filter(({ isMine }) => isMine)).toMatchObject([
      { label: 'Santo', value: 12 },
    ]);

    expect(cardOf(cards, 'edition')).toMatchObject({
      headline: 'En 2018 salimos 215 con Santo, y 4 éramos Julen',
      art: { type: 'year', year: 2018, highlighted: 4 },
    });

    if (surnames.art.type !== cardArtTypes.duel) throw new Error('Not a duel');
    expect(surnames.headline).toBe('Soy Julen Ramos Arruti');
    expect(surnames.art.sides).toMatchObject([
      { label: 'Ramos', detail: '277 veces, puesto 34', mine: '18 en 2018 y 22 en 2019' },
      { label: 'Arruti', detail: '205 veces, puesto 51' },
    ]);
    expect(surnames.art.sides[0].points?.filter(({ mine }) => mine)).toEqual([
      { value: 18, isPartial: false, mine: '2018' },
      { value: 22, isPartial: false, mine: '2019' },
    ]);

    expect(complete.facts).toEqual([
      { label: 'Puesto de Julen', value: '18' },
      { label: 'Puesto de Ramos', value: '34' },
      { label: 'Puesto de Arruti', value: '51' },
      { label: 'Julen en total', value: '763' },
      { label: 'Ramos en total', value: '277' },
      { label: 'Arruti en total', value: '205' },
    ]);
    if (complete.art.type !== cardArtTypes.poster) throw new Error('Not a poster');
    expect(complete.art.points.filter(({ mine }) => mine)).toEqual([
      { value: 52, isPartial: false, mine: '2018' },
      { value: 39, isPartial: false, mine: '2019' },
    ]);
  });

  it('has other cards for a rare name', async () => {
    mockProfile(rareName);
    const { cards } = await storyService(params, seeded(1));
    const surnames = cardOf(cards, 'surnames');

    // The name and the school take the place of the evolution and the schools
    expect(cards.map(({ id }) => id)).toEqual([
      'name',
      'surnames',
      'edition',
      'school',
      'complete',
    ]);
    expect(cardOf(cards, 'name')).toMatchObject({
      headline: 'Zuriñe ha sonado una vez, y es la mía',
      signature: { parts: ['Zuriñe Olalde', 'Lanceros'], years: '2012' },
      sticker: null,
    });
    expect(surnames.art).toMatchObject({ sides: [{ label: 'Olalde', points: null }] });
  });

  it('rejects someone who is not in the lists', async () => {
    mockProfile({ ...twoEditions, participations: [] });

    await expect(storyService(params)).rejects.toThrow(NotFoundError);
    expect(getEntityRanks).not.toHaveBeenCalled();
  });

  it('rejects someone whose editions are not published', async () => {
    mockProfile(twoEditions);
    vi.mocked(getStoryPeriods).mockResolvedValue(
      storyPeriods.filter(({ start_year }) => start_year !== 2018 && start_year !== 2019)
    );

    await expect(storyService(params)).rejects.toThrow(NotFoundError);
  });

  it.each([
    ['the global period', { periods: storyPeriods.slice(1), statistics: storyStatistics }],
    [
      'a statistic',
      {
        periods: storyPeriods,
        statistics: storyStatistics.filter(({ id }) => id !== 'topNames-2018'),
      },
    ],
    [
      'a total',
      {
        periods: storyPeriods,
        statistics: storyStatistics.filter(({ id }) => id !== 'namesDiversity-2018'),
      },
    ],
  ])('fails when %s is missing', async (_, { periods, statistics }) => {
    mockProfile(twoEditions);
    vi.mocked(getStoryPeriods).mockResolvedValue(periods);
    vi.mocked(getStoryStatistics).mockResolvedValue(statistics);

    await expect(storyService(params)).rejects.toThrow(ServerError);
  });
});
