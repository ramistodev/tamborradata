import { useTranslations } from 'next-intl';
import {
  questionInputTypes,
  type QuestionInputType,
  type StoryQuestion,
} from '@/app/types/api/story.types';
import { Icons } from '../../../../../components/Icons';
import { answerResults, getAnswerResult } from '../../utils/getAnswerResult';
import { InputHint } from '../inputs/InputHint';
import { QuestionInputView } from '../inputs/QuestionInputView';

/** Answered with a single touch. The rest of the inputs have their own hint. */
const choiceTypes: QuestionInputType[] = [questionInputTypes.options, questionInputTypes.timeline];

interface QuestionSceneProps {
  title: string;
  text: string | null;
  question: StoryQuestion;
  answer: string | undefined;
  /** Heights of the drawn line, when that was the answer. */
  drawing?: number[];
  onAnswer: (value: string, drawing?: number[]) => void;
}

export function QuestionScene({
  title,
  text,
  question,
  answer,
  drawing,
  onAnswer,
}: QuestionSceneProps) {
  const t = useTranslations('Search.story');
  const result = answer === undefined ? null : getAnswerResult(question, answer);

  return (
    <div className="m-auto flex w-full flex-col gap-8 [@media(max-height:780px)]:gap-4 [@media(max-height:600px)]:gap-2!">
      <div className="flex flex-col gap-3 text-center">
        <h2
          data-title
          className="story-display text-3xl text-balance wrap-break-word sm:text-5xl [@media(max-height:780px)]:text-2xl"
        >
          {title}
        </h2>
        {text && (
          <p
            data-enter
            className="text-lg text-pretty [@media(max-height:780px)]:text-base text-text-secondary"
          >
            {text}
          </p>
        )}
      </div>
      <div data-enter>
        <QuestionInputView
          question={question}
          answer={answer}
          drawing={drawing}
          onAnswer={onAnswer}
        />
      </div>
      {/* It keeps its place before the answer, so nothing jumps under the finger */}
      <div
        role="status"
        className="grid min-h-14 place-items-center [@media(max-height:600px)]:min-h-11!"
      >
        {!result && choiceTypes.includes(question.input.type) && (
          <InputHint text={t('hints.choose')} />
        )}
        {result && (
          <p
            data-feedback
            className="flex items-center gap-3 rounded-full bg-accent px-6 py-3 [@media(max-height:600px)]:py-1.5! text-lg font-bold text-bg sm:text-xl"
          >
            {result === answerResults.correct && <Icons.CheckMark />}
            {result === answerResults.wrong && <Icons.CloseIcon />}
            {question.feedback[result]}
          </p>
        )}
      </div>
    </div>
  );
}
