import 'server-only';
import { ValidationError } from './errors';

/** A fixed message on purpose: the parser's own error quotes part of the body, which holds a name. */
export async function readJsonBody(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ValidationError('The request body must be valid JSON');
  }
}
