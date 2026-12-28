export class RateLimitedError extends Error {
  constructor(public readonly retryAfterSeconds: number) {
    super('Rate limited');
  }
}

/** Asking again would not help: the server does not have it. */
export class NotFoundError extends Error {
  constructor() {
    super('Not found');
  }
}
