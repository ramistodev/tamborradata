import { questionInputTypes, type StoryQuestion } from '@/app/types/api/story.types';
import { DrawInputView } from './DrawInputView';
import { OptionsInputView } from './OptionsInputView';
import { RangeInputView } from './RangeInputView';
import { TapsInputView } from './TapsInputView';
import { TimelineInputView } from './TimelineInputView';

interface QuestionInputViewProps {
  question: StoryQuestion;
  answer: string | undefined;
  /** Heights of the drawn line, when that was the answer. */
  drawing?: number[];
  onAnswer: (value: string, drawing?: number[]) => void;
}

export function QuestionInputView({ question, answer, drawing, onAnswer }: QuestionInputViewProps) {
  const { input } = question;
  const props = { solution: question.answer, answer, onAnswer };

  switch (input.type) {
    case questionInputTypes.range:
      return <RangeInputView input={input} {...props} />;
    case questionInputTypes.options:
      return <OptionsInputView input={input} {...props} />;
    case questionInputTypes.timeline:
      return <TimelineInputView input={input} {...props} />;
    case questionInputTypes.taps:
      return <TapsInputView input={input} {...props} />;
    case questionInputTypes.draw:
      return <DrawInputView input={input} drawing={drawing} {...props} />;
    // It takes the whole screen, see `VersusScene`
    case questionInputTypes.versus:
      return null;
  }
}
