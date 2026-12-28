import 'server-only';
import { RateLimitError } from '@/app/(backend)/lib/errors';
import { rateLimitScopes } from '@/app/(backend)/lib/ratelimit/config';
import { checkRateLimit } from '@/app/(backend)/lib/ratelimit/rateLimiter';
import { readJsonBody } from '@/app/(backend)/lib/readJsonBody';
import { handleError, res } from '@/app/(backend)/lib/response';
import { checkStoryParams } from './dtos/story.schema';
import { storyService } from './services/story.service';

interface RouteContext {
  params: Promise<{ locale: string }>;
}

/** Handles POST requests to `/api/participants/story/[locale]`. */
export async function POST(req: Request, { params }: RouteContext) {
  try {
    const rateLimitResult = checkRateLimit(req.headers, rateLimitScopes.story);

    if (!rateLimitResult.allow) {
      throw new RateLimitError(rateLimitResult.retryAfterSeconds);
    }

    const { locale } = await params;
    const storyParams = checkStoryParams(locale, await readJsonBody(req));

    // About a person and partly random, so it must never be stored
    return res.ok(await storyService(storyParams), { 'Cache-Control': 'no-store' });
  } catch (error) {
    return handleError('POST /api/participants/story/[locale]', error);
  }
}
