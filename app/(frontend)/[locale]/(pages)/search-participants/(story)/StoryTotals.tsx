'use client';
import { createContext, use, type ReactNode } from 'react';
import type { OverviewResponse } from '@/app/types/api/overview.types';

type StoryTotals = Pick<
  NonNullable<OverviewResponse['globalPeriod']>,
  'totalParticipations' | 'startYear' | 'endYear' | 'editionsCount' | 'missingYears'
>;

const StoryTotalsContext = createContext<StoryTotals | null>(null);

/** The figures the page already has, so a story can start before its own data arrives. */
export function StoryTotalsProvider({
  totals,
  children,
}: {
  totals: StoryTotals | undefined;
  children: ReactNode;
}) {
  return <StoryTotalsContext value={totals ?? null}>{children}</StoryTotalsContext>;
}

/** `null` when the page could not load them. */
export const useStoryTotals = () => use(StoryTotalsContext);
