import type { Locale } from '@/app/types/locale';
import { blockType, type ArticleContent } from '../../../types/article.types';
import { createFormatter } from '../shared/format';
import type { ArticleCopy, StoryKind } from './copy.types';
import { aitorByEdition, editions, figures, scenesDistribution } from './figures';

const storyBlockType = {
  heading: blockType.heading,
  text: blockType.text,
  highlight: blockType.hilightedText,
} as const satisfies Record<StoryKind, string>;

export function buildArticleContent(locale: Locale, copy: ArticleCopy): ArticleContent[] {
  const f = createFormatter(locale);
  const { data, used } = copy;
  const pieceTitle = (content: string): ArticleContent => ({ blockType: blockType.text, content });
  const rareRow = (label: string, { stories, shortest }: { stories: number; shortest: number }) => [
    label,
    f.int(stories),
    shortest,
  ];

  return [
    // Layer 1: what the story is and how it is told, with no charts, tables or methodology.
    ...copy.story.map(({ kind, text }): ArticleContent => ({
      blockType: storyBlockType[kind],
      content: text(f),
    })),
    { blockType: blockType.action, label: copy.action, href: '/search-participants' },

    // Layer 2: the story in data. Each piece opens with a bold title (a `text` block, so no extra H2).
    { blockType: blockType.heading, content: data.heading },

    pieceTitle(data.name.lede(f)),
    {
      blockType: blockType.seriesChart,
      series: [
        {
          id: 'aitor',
          label: data.name.label,
          points: editions.map((x, index) => ({ x, y: aitorByEdition[index] })),
        },
      ],
    },

    pieceTitle(data.steps.lede),
    { blockType: blockType.steps, steps: data.steps.items },

    pieceTitle(data.answers.lede),
    { blockType: blockType.chipList, items: data.answers.items.map((label) => ({ label })) },

    pieceTitle(data.scenes.lede(f)),
    { blockType: blockType.distributionChart, buckets: scenesDistribution },

    pieceTitle(data.rare.lede(f)),
    {
      blockType: blockType.dataTable,
      columns: data.rare.columns,
      rows: [
        rareRow(data.rare.all, {
          stories: figures.stories.total,
          shortest: figures.stories.shortest,
        }),
        rareRow(data.rare.uniqueName, figures.uniqueName),
        rareRow(data.rare.everything, figures.rareEverything),
      ],
    },

    pieceTitle(data.ties.lede(f)),
    {
      blockType: blockType.compare,
      left: { label: data.ties.times(5), value: data.ties.names(figures.tiedWith5.names) },
      right: {
        label: data.ties.times(figures.minForRank),
        value: data.ties.names(figures.tiedWith15.names),
        highlighted: true,
      },
    },

    // Last section of the article.
    { blockType: blockType.heading, content: used.heading },
    ...used.blocks.map((text): ArticleContent => ({ blockType: blockType.text, content: text(f) })),
  ];
}
