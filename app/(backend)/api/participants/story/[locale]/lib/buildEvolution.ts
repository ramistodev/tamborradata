import { editionStatuses, type ChartPoint, type EditionStatus } from '@/app/types/api/story.types';
import type { NameEdition, StoryContext } from '../types';
import { roundTo } from './numbers';

/** Years shown before the first participation and after the last one. */
const YEARS_AROUND = 5;
const SHARE_DECIMALS = 2;

export function getStatus(edition: NameEdition | undefined): EditionStatus {
  if (!edition) return editionStatuses.noData;
  return edition.isPartial ? editionStatuses.partial : editionStatuses.complete;
}

/** Every year from `from` to `to`, with its edition when there is data. */
export function fillYears(
  editions: NameEdition[],
  from: number,
  to: number
): { year: number; edition: NameEdition | undefined }[] {
  return Array.from({ length: to - from + 1 }, (_, index) => {
    const year = from + index;
    return { year, edition: editions.find((edition) => edition.year === year) };
  });
}

/** The years around the participations, cut to the first and last editions with data. */
export function getEvolutionWindow({ editions, person }: StoryContext) {
  const from = Math.max(editions[0].year, person.years[0] - YEARS_AROUND);
  const to = Math.min(
    editions[editions.length - 1].year,
    person.years[person.years.length - 1] + YEARS_AROUND
  );

  return { from, to, editions: editions.filter(({ year }) => year >= from && year <= to) };
}

export function toChartPoint(
  year: number,
  edition: NameEdition | undefined,
  { t }: StoryContext
): ChartPoint {
  return {
    label: String(year),
    value: edition ? roundTo(edition.share, SHARE_DECIMALS) : null,
    detail: edition
      ? t(edition.isPartial ? 'nameEvolution.partialDetail' : 'nameEvolution.detail', {
          count: edition.count,
        })
      : null,
    status: getStatus(edition),
    isHighlighted: edition?.isMine ?? false,
  };
}
