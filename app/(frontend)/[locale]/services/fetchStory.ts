import { NotFoundError, RateLimitedError } from '../lib/errors';
import { StoryBody, StoryResponse } from '../../../types/api/story.types';
import { Locale } from '../../../types/locale';

type FetchStoryParams = StoryBody & {
  locale: Locale;
  signal?: AbortSignal;
};

/** Story of `POST /api/participants/story/[locale]`, with its texts already translated. */
export async function fetchStory({
  locale,
  nameKey,
  schoolKey,
  includePossible,
  signal,
}: FetchStoryParams): Promise<StoryResponse> {
  const response = await fetch(`/api/participants/story/${locale}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ nameKey, schoolKey, includePossible }),
    signal,
  });

  if (response.status === 429) {
    const retryAfter = Number(response.headers.get('Retry-After'));
    throw new RateLimitedError(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 60);
  }

  if (response.status === 404) throw new NotFoundError();

  const body = await response.json();

  if (!response.ok) {
    throw new Error(body?.error ?? 'Failed to fetch the story');
  }

  return body as StoryResponse;
}
