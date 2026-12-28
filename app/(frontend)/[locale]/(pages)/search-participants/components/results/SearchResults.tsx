import type { ParticipantsResponse } from '../../../../../../types/api/participants.types';
import { useTranslations } from 'next-intl';
import type { SearchParams } from '../../hooks/useSearchForm';
import { StoryEntry } from '../../(story)/components/StoryEntry';
import { NoResults } from '../status/NoResults';
import { ParticipantCard } from './ParticipantCard';
import { ResultsSkeleton } from './ResultsSkeleton';
import { SearchError } from '../status/SearchError';
import { SearchPrompt } from '../status/SearchPrompt';
import { SearchRateLimited } from '../status/SearchRateLimited';
import { SearchSummary } from './SearchSummary';

type SearchResultsProps = {
  search: SearchParams | null;
  records: ParticipantsResponse[] | undefined;
  isFetching: boolean;
  isError: boolean;
  /** Seconds to wait when the API refused the search for being too frequent; `null` otherwise. */
  retryAfterSeconds: number | null;
  onRetry: () => void;
  onClear: () => void;
};

export function SearchResults({
  search,
  records,
  isFetching,
  isError,
  retryAfterSeconds,
  onRetry,
  onClear,
}: SearchResultsProps) {
  const t = useTranslations('Search.results');

  if (!search) return <SearchPrompt />;
  if (isFetching) return <ResultsSkeleton />;
  // Before `isError`: a rate-limited search is an error too, and has its own message
  if (retryAfterSeconds !== null) {
    return <SearchRateLimited retryAfterSeconds={retryAfterSeconds} onRetry={onRetry} />;
  }
  if (isError) return <SearchError onRetry={onRetry} />;
  if (!records || records.length === 0) return <NoResults />;

  const participations = records.reduce((total, record) => total + record.participations.length, 0);

  return (
    <div className="flex flex-col gap-4">
      <SearchSummary
        records={records.length}
        participations={participations}
        participant={search.participant}
        school={records[0].school.canonicalName}
        onClear={onClear}
      />
      <div className="flex flex-wrap gap-4">
        {records.map((record) => (
          <ParticipantCard key={record.nameKey} record={record} />
        ))}
      </div>
      <p className="max-w-3xl text-pretty">{t('grouping')}</p>
      {records.map((record) => (
        <StoryEntry key={record.nameKey} record={record} isOnlyOne={records.length === 1} />
      ))}
    </div>
  );
}
