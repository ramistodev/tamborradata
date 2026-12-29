import {
  chartVariants,
  questionInputTypes,
  storyContentTypes,
  type StoryContent,
  type StoryScene,
} from '@/app/types/api/story.types';
import { BarsContent } from './BarsContent';
import { DotsContent } from './DotsContent';
import { EditionsContent } from './EditionsContent';
import { FigureContent } from './FigureContent';
import { GroupsContent } from './GroupsContent';
import { LineContent } from './LineContent';
import { QuestionScene } from './QuestionScene';
import { RankingContent } from './RankingContent';
import { VersusScene } from './VersusScene';

/** As big as it can be with its longest word, which is often a name, in a single line. */
const getMessageSize = (title: string) => {
  const longest = Math.max(...title.split(' ').map((word) => word.length));
  return `min(clamp(2.5rem, 12vw, 6.5rem), ${125 / longest}vw)`;
};

interface SceneProps {
  scene: StoryScene;
  answer: string | undefined;
  /** Heights of the drawn line, when that was the answer. */
  drawing?: number[];
  onAnswer: (value: string, drawing?: number[]) => void;
}

export function Scene({ scene, answer, drawing, onAnswer }: SceneProps) {
  const { title, text, content } = scene;

  if (content.type === storyContentTypes.question) {
    if (content.input.type === questionInputTypes.versus) {
      return (
        <VersusScene
          title={title}
          text={text}
          question={content}
          input={content.input}
          answer={answer}
          onAnswer={onAnswer}
        />
      );
    }

    return (
      <QuestionScene
        title={title}
        text={text}
        question={content}
        answer={answer}
        drawing={drawing}
        onAnswer={onAnswer}
      />
    );
  }

  if (content.type === storyContentTypes.message) {
    return (
      <div className="m-auto flex w-full flex-col gap-6 text-center">
        <h2
          data-title
          style={{ fontSize: getMessageSize(title) }}
          className="story-display text-balance wrap-break-word"
        >
          {title}
        </h2>
        <p data-enter className="mx-auto max-w-md text-xl text-text-secondary">
          {text}
        </p>
      </div>
    );
  }

  // A figure is read before what it means; the rest of contents need the title first
  const isFigure = content.type === storyContentTypes.figure;

  return (
    <div className="m-auto flex w-full flex-col gap-8 [@media(max-height:780px)]:gap-4">
      <div className={`flex flex-col gap-3 ${isFigure ? 'order-last text-center' : ''}`}>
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
      <div data-enter>{renderContent(content)}</div>
    </div>
  );
}

function renderContent(content: StoryContent) {
  switch (content.type) {
    case storyContentTypes.figure:
      return <FigureContent figure={content} />;
    case storyContentTypes.chart:
      return content.variant === chartVariants.bars ? (
        <BarsContent points={content.points} />
      ) : (
        <LineContent chart={content} />
      );
    case storyContentTypes.ranking:
      return <RankingContent ranking={content} />;
    case storyContentTypes.dots:
      return <DotsContent total={content.total} highlighted={content.highlighted} />;
    case storyContentTypes.groups:
      return <GroupsContent groups={content.groups} />;
    case storyContentTypes.editions:
      return <EditionsContent editions={content.editions} />;
    default:
      return null;
  }
}
