import { beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '@/app/(backend)/api/participants/story/[locale]/route';
import { storyService } from '@/app/(backend)/api/participants/story/[locale]/services/story.service';
import { NotFoundError } from '@/app/(backend)/lib/errors';
import { checkRateLimit } from '@/app/(backend)/lib/ratelimit/rateLimiter';
import type { StoryResponse } from '@/app/types/api/story.types';
import { jsonRequest, rawRequest, readJson, routeContext } from '@/test/helpers/route';

vi.mock('@/app/(backend)/core/logger', async () =>
  (await import('@/test/helpers/loggerMock')).loggerModule()
);
vi.mock('@/app/(backend)/api/participants/story/[locale]/services/story.service', () => ({
  storyService: vi.fn(),
}));
vi.mock('@/app/(backend)/lib/ratelimit/rateLimiter', () => ({ checkRateLimit: vi.fn() }));

const PATH = '/api/participants/story/es';
const body = { nameKey: 'ane garcia', schoolKey: 'school', includePossible: false };
const context = routeContext({ locale: 'es' });

describe('POST /api/participants/story/[locale]', () => {
  beforeEach(() => {
    vi.mocked(checkRateLimit).mockReturnValue({ allow: true });
  });

  it('answers the story and forbids storing it', async () => {
    const story = { scenes: [] } as unknown as StoryResponse;
    vi.mocked(storyService).mockResolvedValue(story);

    const response = await POST(jsonRequest(PATH, body), context);

    expect(response.status).toBe(200);
    expect(await readJson(response)).toEqual(story);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(storyService).toHaveBeenCalledWith({ ...body, locale: 'es' });
    expect(checkRateLimit).toHaveBeenCalledWith(expect.any(Headers), 'story');
  });

  it('answers 404 when the person does not exist', async () => {
    vi.mocked(storyService).mockRejectedValue(new NotFoundError('missing'));

    expect((await POST(jsonRequest(PATH, body), context)).status).toBe(404);
  });

  it('answers 400 to an invalid body', async () => {
    expect((await POST(rawRequest(PATH, '{'), context)).status).toBe(400);
    expect((await POST(jsonRequest(PATH, {}), context)).status).toBe(400);
    expect(storyService).not.toHaveBeenCalled();
  });

  it('answers 429 over the limit without reading anything', async () => {
    vi.mocked(checkRateLimit).mockReturnValue({ allow: false, retryAfterSeconds: 7 });

    const response = await POST(jsonRequest(PATH, body), context);

    expect(response.status).toBe(429);
    expect(response.headers.get('retry-after')).toBe('7');
    expect(storyService).not.toHaveBeenCalled();
  });
});
