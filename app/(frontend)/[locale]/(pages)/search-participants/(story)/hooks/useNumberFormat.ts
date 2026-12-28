import { useFormatter } from 'next-intl';
import { GROUPED } from '../utils/groupedNumbers';

/** Numbers of the story, always with their thousands apart. */
export function useNumberFormat(): (value: number) => string {
  const format = useFormatter();

  return (value) => format.number(value, GROUPED);
}
