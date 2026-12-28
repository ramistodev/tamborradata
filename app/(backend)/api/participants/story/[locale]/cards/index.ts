import { cardIds, type CardId, type StoryCard } from '@/app/types/api/story.types';
import type { CardBuilder, StoryContext } from '../types';
import { completeCard } from './complete.card';
import { editionCard } from './edition.card';
import { evolutionCard } from './evolution.card';
import { nameCard } from './name.card';
import { schoolCard } from './school.card';
import { schoolsCard } from './schools.card';
import { surnamesCard } from './surnames.card';

const CARDS = 5;

/**
 * From the one that tells the most to the least. The last two repeat some of the figures of the rest
 * and are only there for the names without evolution or schools, and the people without surnames.
 */
const builders: CardBuilder[] = [
  evolutionCard,
  schoolsCard,
  surnamesCard,
  editionCard,
  completeCard,
  nameCard,
  schoolCard,
];

/** From only the name to everything. */
const order: CardId[] = Object.values(cardIds);

/**
 * The downloadable cards. Each one gives away something more than the name (the surnames, the school
 * or everything) and says nothing about the rest, so choosing a card is choosing what to share.
 */
export const buildCards = (context: StoryContext): StoryCard[] =>
  builders
    .map((build) => build(context))
    .filter((card) => card !== null)
    .slice(0, CARDS)
    .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
