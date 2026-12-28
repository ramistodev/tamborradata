import {
  questionInputTypes,
  storyContentTypes,
  type QuestionInput,
  type StoryPerson,
  type StoryScene,
} from '@/app/types/api/story.types';

export interface StoryAnswer {
  value: string;
  /** Heights of the line, when the answer was drawn. */
  drawing?: number[];
}

interface StoredAnswer extends StoryAnswer {
  /** The question it was given to: another visit can ask something else in the same scene. */
  question: string;
}

export type StoryAnswers = Record<string, StoryAnswer>;

const getKey = ({ name, surnames, school }: StoryPerson) =>
  `tamborradata:story:${school.schoolKey}:${[name, ...surnames].join(' ')}`;

/** The answers of the person that still make sense for these scenes. */
export function readAnswers(person: StoryPerson, scenes: StoryScene[]): StoryAnswers {
  try {
    const stored: Record<string, StoredAnswer> = JSON.parse(
      window.sessionStorage.getItem(getKey(person)) ?? '{}'
    );

    return Object.fromEntries(
      scenes.flatMap(({ id, title, content }) => {
        const answer = stored[id];
        const isValid =
          content.type === storyContentTypes.question &&
          answer?.question === title &&
          isPossible(content.input, answer.value);

        return isValid ? [[id, { value: answer.value, drawing: answer.drawing }]] : [];
      })
    );
  } catch {
    // Without storage, or with something else in it, the questions are just asked again
    return {};
  }
}

export function saveAnswers(person: StoryPerson, scenes: StoryScene[], answers: StoryAnswers) {
  const stored = Object.fromEntries(
    scenes.flatMap(({ id, title }) =>
      answers[id] ? [[id, { ...answers[id], question: title } satisfies StoredAnswer]] : []
    )
  );

  try {
    window.sessionStorage.setItem(getKey(person), JSON.stringify(stored));
  } catch {
    // The answers still last while the story is open
  }
}

function isPossible(input: QuestionInput, value: string): boolean {
  switch (input.type) {
    case questionInputTypes.range:
      return Number(value) >= input.min && Number(value) <= input.max;
    case questionInputTypes.taps:
      return Number(value) >= 1 && Number(value) <= input.max;
    case questionInputTypes.timeline:
      return input.years.includes(Number(value));
    case questionInputTypes.draw:
      return input.points.some(({ label }) => label === value);
    case questionInputTypes.options:
    case questionInputTypes.versus:
      return input.options.some((option) => option.value === value);
  }
}
