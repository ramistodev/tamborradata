import type { ArticleTexts } from '../../../types/article.types';
import { articleSlugs } from '../../slugs';
import { buildArticleContent } from './build';
import type { ArticleCopy, StoryItem } from './copy.types';
import { figures } from './figures';

const heading = (content: string): StoryItem => ({ kind: 'heading', text: () => content });
const text = (content: StoryItem['text']): StoryItem => ({ kind: 'text', text: content });
const highlight = (content: string): StoryItem => ({ kind: 'highlight', text: () => content });

const { aitor, names, stories, tiedWith5 } = figures;
const namesArticle = `/articles/${articleSlugs['detras-de-cada-dato-hay-una-historia-y-un-problema-que-resolver'].en}`;
const reliabilityArticle = `/articles/${articleSlugs['como-de-fiables-son-los-datos-de-tamborradata'].en}`;

const copy: ArticleCopy = {
  story: [
    text(
      () =>
        '**Tamborradata Story is a free interactive recap of a person’s time in Donostia’s Children’s Tamborrada.** It looks back on the years they took part, their school and the story of their first name and surnames.'
    ),
    text(
      () =>
        'It all starts with very little. In the lists of the Children’s Tamborrada, each participant takes up a single line, with their name on a school’s page in a given year. There are no photos and no anecdotes. What can you tell with that?'
    ),
    text(
      (f) =>
        `More than it seems. Let us imagine Aitor Goikoetxea Lasa. He does not exist, we made him up, but his first name does have a real story. Aitor appears ${f.int(aitor.total)} times in the lists and has been in ${f.int(aitor.schools)} of the ${f.int(aitor.allSchools)} schools and companies. In 2008 there were ${f.int(aitor.y2008)}. In 2026, only ${f.int(aitor.y2026)}.`
    ),
    text(
      () =>
        'Had Aitor taken part in 2008, he would have paraded surrounded by namesakes without knowing it. His line does not say so. All the others do.'
    ),

    heading('From a line to a story'),
    text(
      (f) =>
        `The Story places one person’s line next to the ${f.int(figures.participations)} participations we have gathered, from ${f.int(figures.editions)} editions. That way it can tell whether their name was among the most repeated that year, which of their two surnames is heard more often or how many people took part with their school.`
    ),
    text(
      () =>
        'That is why the first thing you see is a screen filling with dots, one for each participation, and yours lighting up among them.'
    ),
    highlight('One line says you were there. All of them together tell what it was like.'),
    text(
      (f) =>
        `Then it is time to play. Before giving you some of the answers, the Story asks you. What position did your name reach? Which of your surnames is repeated more? Sometimes you answer by choosing and sometimes by drawing a line with your finger or hitting a drum. There are ${f.int(figures.maxQuestions)} questions at most, and they can change from one visit to the next.`
    ),

    heading('Why is the story not the same for everyone?'),
    text(
      () =>
        'Because not everyone has the same things to tell. Before starting, the Story looks for what is special about each case. Perhaps a surname made its debut in the lists with you. Perhaps nobody else has your first name, or your school has grown a lot since you took part. If it finds something like that, it gives it priority. If not, it starts with the name.'
    ),
    text(
      () =>
        'The texts are not made up by artificial intelligence when you open the story. They are sentences prepared beforehand, in Spanish, Basque and English, and completed with each person’s data. If a piece of data is missing, its sentence does not appear.'
    ),

    heading('What if nobody else has your name?'),
    text(
      (f) =>
        `That was the big question. Would someone with an uncommon name be left without a story? These are not rare cases. Of the ${f.int(names.distinct)} different first names in the lists, ${f.int(names.rare)} appear fewer than fifteen times, and ${f.int(names.once)} only once.`
    ),
    text(
      () =>
        'We checked, and they are not left without one. When one thing is missing, another takes its place. If the name is very uncommon, the Story does not mention its position. It tells how many times it has appeared and where its initial stands. Something similar happens with uncommon surnames. And if the school was small, it shows how many people took part that year.'
    ),
    text(
      (f) =>
        `The shortest story has ${f.int(stories.shortest)} scenes. The usual number is ${f.int(stories.median)}. And anyone with a unique name is told exactly that nobody else in the lists has it and that the name is all theirs.`
    ),
    highlight('If you appear in the search, you have your story.'),

    heading('What the Story prefers not to say'),
    text(
      (f) =>
        `With little data it is easy to talk nonsense. There are ${f.int(tiedWith5.names)} names that appear exactly five times. Lined up, they go from number ${f.int(tiedWith5.first)} to number ${f.int(tiedWith5.last)}, and the only thing that separates them is alphabetical order. Telling someone that their name is number ${f.int(tiedWith5.first)} would be giving them a figure that means nothing. That is why we only mention the position of a name from fifteen appearances upwards.`
    ),
    text(
      () =>
        'It also keeps quiet when it does not know whether two records are the same person. One list may show “Aitor Goikoetxea Lasa” and another, from the same school, just “Aitor Goikoetxea”. It could be him. It could be someone else. In that case the Story does not decide. It asks “Are you Aitor Goikoetxea too?” and only adds that year if you say yes.'
    ),
    text(
      (f) =>
        `There is one limit we cannot get past. In ${f.int(figures.ambiguous)} participations, ${f.percent(figures.ambiguousPct)}, we have not been able to separate the first name from the surnames with certainty. They do not appear in the search and have no story either. In another article we explain [how we tell a first name from a surname](${namesArticle}).`
    ),

    heading('A card to share, if you want'),
    text(
      (f) =>
        `At the end you can choose from ${f.int(figures.cards.min)} or ${f.int(figures.cards.max)} cards with your data, to save or share. The image is created in your own browser and is not sent to Tamborradata. We do not store the story either, as it is prepared every time someone opens it.`
    ),
    text(
      () =>
        'There is an anonymous version, which shows at most two of these three things, the first name, the first surname and the school. If the card is about someone else, think twice before posting it, especially if they are a minor.'
    ),
    text(
      () =>
        'The idea of summing up personal data in short screens and a final image is reminiscent of Spotify Wrapped, and it did inspire us. Tamborradata is not related to Spotify. The difference is that this does not look back on the past year, but on a day of drums that may be a long way behind you.'
    ),

    heading('How to see yours'),
    text(
      () =>
        'Go to the [participant search](/search-participants), type the first name and the two surnames, choose the school and press “See your story”. You do not need to sign up.'
    ),
    text(
      () =>
        'Aitor Goikoetxea Lasa will not find anything, because he never existed. You, if you took part in any of these editions, may have a line waiting for you.'
    ),
  ],
  action: 'Find my story',
  data: {
    heading: 'The story in data',
    name: {
      lede: (f) =>
        `**From ${f.int(aitor.y2008)} participants called Aitor in 2008 to ${f.int(aitor.y2026)} in 2026.** How many there were in each edition (there are no data for 2009, 2010 or 2021, the 2012 edition is incomplete, and in 2022 some schools did not take part because of covid).`,
      label: 'Participants called Aitor',
    },
    steps: {
      lede: '**From the search to the card, in five steps.** This is what happens when someone opens their story.',
      items: [
        {
          title: 'Finding the line',
          description:
            'The search locates that person’s records at their school. If one is doubtful, it asks.',
        },
        {
          title: 'Placing it next to the others',
          description:
            'It is matched with the statistics already published on first names, surnames and schools in every edition.',
        },
        {
          title: 'Choosing what to tell',
          description:
            'The most striking traits are picked, and whatever would mean nothing with so little data is left out.',
        },
        {
          title: 'Putting the scenes together',
          description:
            'Each piece of data gets its sentence, its drawing and, sometimes, a question.',
        },
        {
          title: 'Drawing the card',
          description: 'The browser creates the image with the data of the story.',
        },
      ],
    },
    answers: {
      lede: '**Six ways to answer.** Each story uses only some of them.',
      items: [
        'Slide to a number',
        'Choose an option',
        'Choose a year',
        'Draw a line',
        'Pit two surnames against each other',
        'Hit the drum',
      ],
    },
    scenes: {
      lede: (f) =>
        `**Most stories have between 13 and 16 scenes and none has fewer than ${f.int(stories.shortest)}.** How many of the ${f.int(stories.total)} possible stories there are by number of scenes, leaving out questions and cards.`,
    },
    rare: {
      lede: (f) =>
        `**With an uncommon first name and uncommon surnames, the shortest story has ${f.int(figures.rareEverything.shortest)} scenes.** Uncommon means appearing fewer than fifteen times across all the editions.`,
      columns: ['Stories', 'How many', 'Shortest'],
      all: 'All',
      uniqueName: 'Unique first name',
      everything: 'Uncommon name and surnames',
    },
    ties: {
      lede: () =>
        '**The fewer times a name appears, the more ties there are.** How many names appear exactly five times and how many appear fifteen.',
      times: (count) => `They appear ${count} times`,
      names: (count) => `${count} names`,
    },
  },
  used: {
    heading: 'Data used',
    blocks: [
      (f) =>
        `**Which data.** Participations in ${f.int(figures.editions)} editions of the Children’s Tamborrada: 2008, 2011 to 2020 and 2022 to 2026. Queried on 29 December 2026, on the versions published on 13 December 2026 (the 2008 one, on 18 October). In another article we explain [how reliable they are and where they fall short](${reliabilityArticle}).`,
      (f) =>
        `**What a story is in this count.** Each combination of full name and school with an identified first name. There are ${f.int(stories.total)}. They do not equal people, because someone who changed schools, or whose name was written in two ways, counts more than once.`,
      () =>
        '**How we counted the scenes.** By applying the rules of the Story to every combination, not by opening them one by one. The shortest ones, with seven scenes, combine a unique first name with three or more words in the surnames. As they cannot be separated with certainty, the Story does not talk about them.',
      () =>
        '**Limits.** The Story only knows what the lists say. A name making its debut in them does not mean that nobody in Donostia had it before, and a missing year does not prove that the person did not take part.',
      () =>
        '**Privacy.** Aitor Goikoetxea Lasa is an invented name. The figures in this article are aggregates and do not describe any particular participant.',
    ],
  },
};

const texts: ArticleTexts = {
  title: 'How a line in a list becomes your story',
  description:
    'Tamborradata Story is the interactive recap of your time in Donostia’s Children’s Tamborrada. What it is, how it is made and what it tells when nobody else has your name.',
  category: 'How it is made',
  readTime: '7 min',
  articleContent: buildArticleContent('en', copy),
};

export default texts;
