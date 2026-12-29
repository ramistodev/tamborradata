import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../lib/queryKeys';
import { fetchStory } from '../../services/fetchStory';
import { useLocale } from 'next-intl';

/** Story of a participant. Call it only from the open dialog: every mount can be a request. */
export function useStoryQuery(nameKey: string, schoolKey: string, includePossible: boolean) {
  const locale = useLocale();
  return useQuery({
    queryKey: queryKeys.story(nameKey, schoolKey, includePossible, locale),
    queryFn: ({ signal }) => fetchStory({ locale, nameKey, schoolKey, includePossible, signal }),
    enabled: Boolean(nameKey) && Boolean(schoolKey),
    staleTime: Infinity,
    gcTime: Infinity,
    retry: 0,
    refetchOnWindowFocus: false,
  });
}
