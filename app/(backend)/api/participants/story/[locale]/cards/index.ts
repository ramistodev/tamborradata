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

/** From the name to everything. */
const order: CardId[] = Object.values(cardIds);

/** The downloadable cards, each one about something different. */
export const buildCards = (context: StoryContext): StoryCard[] =>
  builders
    .map((build) => build(context))
    .filter((card) => card !== null)
    .slice(0, CARDS)
    .sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

/**
 * To find someone it takes the name, both surnames and the school. Each of these cards has two at
 * most of the name, the first surname and the school. The second surname does not even reach them.
 */
export function buildAnonymousCards(context: StoryContext): StoryCard[] {
  const { person, surnames } = context;
  const [first] = person.surnames;

  return buildCards({
    ...context,
    isAnonymous: true,
    person: { ...person, surnames: person.surnames.slice(0, 1) },
    surnames: surnames.filter(({ key }) => key === first?.key),
  });
}
