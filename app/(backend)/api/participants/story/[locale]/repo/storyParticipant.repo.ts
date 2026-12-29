import 'server-only';
import { supabaseClient } from '@/app/(backend)/core/db/supabaseClient';
import { ServerError } from '@/app/(backend)/lib/errors';
import type { StoryBody } from '@/app/types/api/story.types';
import { nameResolutionStatus, tables } from '@/app/types/dbSchema';
import type { StoryParticipantRow } from '../types';

/**
 * Every edition of an exact name in a school, latest first. It goes through the `name_key` index
 * instead of repeating the search, which has to read all the participants of the school.
 */
export async function getStoryParticipations({
  nameKey,
  schoolKey,
}: Pick<StoryBody, 'nameKey' | 'schoolKey'>): Promise<StoryParticipantRow[]> {
  const { data, error } = await supabaseClient
    .from(tables.participants)
    .select(
      `year,
       school:schools!inner(id, canonical_name, school_key),
       resolution:participant_name_resolutions!inner(primary_name, primary_name_key, name_keys, surnames, surname_keys)`
    )
    .eq('name_key', nameKey)
    .eq('school.school_key', schoolKey)
    .eq('resolution.status', nameResolutionStatus.resolved)
    .order('year', { ascending: false })
    .returns<StoryParticipantRow[]>();

  if (error) {
    throw new ServerError(`Failed to fetch the story participations: ${error.message}`);
  }

  return data ?? [];
}
