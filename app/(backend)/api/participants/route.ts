import 'server-only';
import { checkParams } from './dtos/participants.schema';
import { participantsService } from './services/participants.service';
import { RateLimitError } from '../../lib/errors';
import { readJsonBody } from '../../lib/readJsonBody';
import { handleError, res } from '../../lib/response';
import { rateLimitScopes } from '../../lib/ratelimit/config';
import { checkRateLimit } from '../../lib/ratelimit/rateLimiter';

/** Handles POST requests to `/api/participants`. */
export async function POST(req: Request) {
  try {
    const rateLimitResult = checkRateLimit(req.headers, rateLimitScopes.search);

    if (!rateLimitResult.allow) {
      throw new RateLimitError(rateLimitResult.retryAfterSeconds);
    }

    const { tokens, schoolKey: cleanSchoolKey } = checkParams(await readJsonBody(req));

    const participants = await participantsService(tokens, cleanSchoolKey);

    return res.ok(participants);
  } catch (error) {
    return handleError('POST /api/participants', error);
  }
}
