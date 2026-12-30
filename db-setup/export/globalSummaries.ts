import type { CalculatedStatistic } from './calculateGlobal';
import type { Row } from './source';

export interface GlobalSummary {
  section: string;
  locale: 'es' | 'eu' | 'en';
  template: string;
}

/**
 * The texts of the global period. The pipeline writes them with AI and saves them in its database,
 * so these ones are written by hand, with every figure and position taken from the statistics.
 */
export function buildGlobalSummaries(statistics: readonly CalculatedStatistic[]): GlobalSummary[] {
  const rowsOf = (category: string): Row[] => {
    const statistic = statistics.find((other) => other.category === category);
    if (!statistic) throw new Error(`The '${category}' statistic is missing`);
    return statistic.rows;
  };
  const value = (category: string, metricKey: string) =>
    Number(rowsOf(category).find(({ metric_key }) => metric_key === metricKey)?.value_numeric);
  const top = (category: string, count: number) =>
    rowsOf(category)
      .filter(({ rank }) => (rank as number) <= count)
      .sort((a, b) => (a.rank as number) - (b.rank as number))
      .map(({ entity_label, school_id }) =>
        school_id ? `{{school:${school_id}}}` : (entity_label as string)
      );
  const growth = (year: string) =>
    Number(rowsOf('participantsGrowthRate').find((row) => row.dimension_key === year)?.value);

  const names = top('topNames', 5);
  const surnames = top('topSurnames', 3);
  const schools = top('topSchools', 3);
  const [comebackName] = top('nameComebacks', 1);
  const [comebackSurname] = top('surnameComebacks', 1);
  const [constantSchool] = top('mostConstantSchools', 1);
  const longevity = rowsOf('schoolLongevity').map((row) => row.value as number);
  const editions = Math.max(...longevity);
  const everyEdition = longevity.filter((count) => count === editions).length;
  const total = value('totalParticipants', 'participant_count');
  const recordYear = value('participationRecordYears', 'record_year');
  const record = value('participationRecordYears', 'record_participant_count');
  const distinctNames = value('namesDiversity', 'distinct_count');
  const distinctSurnames = value('surnamesDiversity', 'distinct_count');
  const nameShare = value('nameConcentration', 'top_k_share');
  const surnameShare = value('surnameConcentration', 'top_k_share');
  const fall = Math.abs(growth('2022'));
  const rise = growth('2023');

  const es = (number: number) => String(number).replace('.', ',');
  const list = (items: string[], and: string) =>
    `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1]}`;

  const templates: Record<string, Record<GlobalSummary['locale'], string>> = {
    periodIntro: {
      es: `Diez ediciones entre 2016 y 2026, con **el máximo de participantes en ${recordYear}**. La edición de 2021 no tiene datos y la de 2022 fue la más pequeña del periodo.`,
      eu: `Hamar edizio 2016 eta 2026 artean, eta **parte-hartzaile gehien ${recordYear}. urtean**. 2021eko ediziorako ez dago daturik, eta 2022koa izan zen aldi honetako txikiena.`,
      en: `Ten editions between 2016 and 2026, with **the most participants in ${recordYear}**. There is no data for 2021, and the 2022 edition was the smallest of the period.`,
    },
    names: {
      es: `**${names[0]} es el nombre más frecuente**, seguido de ${list(names.slice(1), 'y')}. Los cinco aparecen en todas las ediciones del periodo. ${comebackName} encabeza los nombres que volvieron tras faltar en alguna edición.`,
      eu: `**${names[0]} da izenik ohikoena**, eta atzetik datoz ${list(names.slice(1), 'eta')}. Bostak aldi honetako edizio guztietan agertzen dira. ${comebackName} da edizioren batean falta izan ondoren itzuli diren izenen artean lehena.`,
      en: `**${names[0]} is the most common name**, followed by ${list(names.slice(1), 'and')}. All five appear in every edition of the period. ${comebackName} leads the names that came back after missing an edition.`,
    },
    surnames: {
      es: `**${surnames[0]} es el apellido más frecuente**, por delante de ${list(surnames.slice(1), 'y')}. Los tres aparecen en todas las ediciones del periodo. ${comebackSurname} encabeza los apellidos que volvieron tras faltar en alguna edición.`,
      eu: `**${surnames[0]} da abizenik ohikoena**, ${list(surnames.slice(1), 'eta')} abizenen aurretik. Hirurak aldi honetako edizio guztietan agertzen dira. ${comebackSurname} da edizioren batean falta izan ondoren itzuli diren abizenen artean lehena.`,
      en: `**${surnames[0]} is the most common surname**, ahead of ${list(surnames.slice(1), 'and')}. All three appear in every edition of the period. ${comebackSurname} leads the surnames that came back after missing an edition.`,
    },
    schools: {
      es: `**${schools[0]}** es el colegio con más participantes, seguido de ${list(schools.slice(1), 'y')}. También es el que reúne más nombres y más apellidos distintos.`,
      eu: `**${schools[0]}** da parte-hartzaile gehien dituen ikastetxea, eta atzetik datoz ${list(schools.slice(1), 'eta')}. Izen eta abizen desberdin gehien biltzen dituena ere bada.`,
      en: `**${schools[0]}** is the school with the most participants, followed by ${list(schools.slice(1), 'and')}. It also has the most distinct names and surnames.`,
    },
    identityDiversity: {
      es: `Hay **${distinctNames} nombres distintos** y **${distinctSurnames} apellidos distintos**. Los cinco nombres más frecuentes reúnen el ${es(nameShare)} % del total, y los cinco apellidos más frecuentes, el ${es(surnameShare)} %.`,
      eu: `**${distinctNames} izen desberdin** eta **${distinctSurnames} abizen desberdin** daude. Bost izen ohikoenek guztizkoaren %${es(nameShare)} biltzen dute, eta bost abizen ohikoenek, %${es(surnameShare)}.`,
      en: `There are **${distinctNames} distinct names** and **${distinctSurnames} distinct surnames**. The five most common names add up to ${nameShare}% of the total, and the five most common surnames to ${surnameShare}%.`,
    },
    schoolsEvolution: {
      es: `**${everyEdition} colegios participaron en las ${editions} ediciones con datos.** ${constantSchool} es el que menos cambió de tamaño de una edición a otra.`,
      eu: `**${everyEdition} ikastetxek parte hartu zuten datuak dituzten ${editions} edizioetan.** ${constantSchool} da edizio batetik bestera tamainaz gutxien aldatu dena.`,
      en: `**${everyEdition} schools took part in the ${editions} editions with data.** ${constantSchool} is the one whose size changed the least from one edition to the next.`,
    },
    participationDynamics: {
      es: `El periodo suma **${total} participantes**. La participación cayó un ${es(fall)} % en 2022 y subió un ${es(rise)} % en 2023. El máximo llegó en ${recordYear}, con ${record}.`,
      eu: `Aldi honetan **${total} parte-hartzaile** izan ziren guztira. Parte-hartzea %${es(fall)} jaitsi zen 2022an, eta %${es(rise)} igo 2023an. Gehienekoa ${recordYear}. urtean izan zen, ${record} parte-hartzailerekin.`,
      en: `The period adds up to **${total} participants**. Participation fell by ${fall}% in 2022 and rose by ${rise}% in 2023. The highest figure came in ${recordYear}, with ${record}.`,
    },
    periodOutro: {
      es: `Entre 2016 y 2026 hubo **${total} participaciones** repartidas en ${editions} ediciones y ${longevity.length} colegios.`,
      eu: `2016 eta 2026 artean **${total} parte-hartze** izan ziren, ${editions} ediziotan eta ${longevity.length} ikastetxetan banatuta.`,
      en: `Between 2016 and 2026 there were **${total} participations** across ${editions} editions and ${longevity.length} schools.`,
    },
  };

  return Object.entries(templates).flatMap(([section, byLocale]) =>
    (Object.keys(byLocale) as GlobalSummary['locale'][]).map((locale) => ({
      section,
      locale,
      template: byLocale[locale],
    }))
  );
}
