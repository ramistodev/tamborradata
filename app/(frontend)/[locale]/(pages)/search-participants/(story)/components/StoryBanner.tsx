import { useTranslations } from 'next-intl';
import { useStoryBanner } from '../hooks/useStoryBanner';
import { anybody } from '../story-fonts';
import { useStoryTotals } from '../StoryTotals';

interface StoryBannerProps {
  name: string;
  years: number[];
  isOnlyOne: boolean;
  isPaused: boolean;
  onOpen: () => void;
  className: string;
}

const WHITE = '#fff';
const NAVY = '#08101f';
const MINE = '#ffd23f';

/** How long the name was heard in each edition is not known yet, only which ones are theirs. */
const STICK = 150;
const MY_STICK = 168;
const RINGS = 3;

/** A drum from above with a stick for each edition, the ones of the person in yellow. */
export function StoryBanner({
  name,
  years,
  isOnlyOne,
  isPaused,
  onOpen,
  className,
}: StoryBannerProps) {
  const t = useTranslations('Search.story');
  const bannerRef = useStoryBanner(isPaused);
  const editions = useEditionYears(years);
  const [firstName] = name.split(' ');

  return (
    <button
      ref={bannerRef}
      type="button"
      aria-haspopup="dialog"
      aria-label={`${t('banner.first')} ${t('banner.second')}, ${name}`}
      onClick={onOpen}
      className={`${anybody.variable} relative block cursor-pointer overflow-hidden bg-[#0050cc] text-left text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#ffd23f] ${className}`}
    >
      <svg
        viewBox="-190 -190 380 380"
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -right-14 size-55 -translate-y-1/2 overflow-visible max-[380px]:-right-13 max-[380px]:size-48 sm:right-2 sm:size-66"
      >
        {Array.from({ length: RINGS }, (_, index) => (
          <circle key={index} data-ring r="100" fill="none" stroke={WHITE} opacity="0" />
        ))}
        {editions.map((year, index) => {
          const isMine = years.includes(year);
          const color = isMine ? MINE : WHITE;
          const end = isMine ? MY_STICK : STICK;

          return (
            <g key={year} transform={`rotate(${(index * 360) / editions.length})`}>
              {/* One follows the mouse and the other one the beats */}
              <g data-pull>
                <g data-stick data-mine={isMine || undefined}>
                  <line y1="-60" y2={-end} stroke={color} strokeWidth={isMine ? 6 : 4} />
                  <circle cy={-end} r={isMine ? 11 : 7.5} fill={color} />
                </g>
              </g>
            </g>
          );
        })}
        <g data-drum>
          <circle r="100" fill={NAVY} />
          <g data-skin>
            <circle r="86" fill={WHITE} />
            <circle r="78" fill="none" stroke={NAVY} strokeOpacity="0.2" strokeWidth="1.5" />
            <text
              y="17"
              textAnchor="middle"
              fill={NAVY}
              style={{ fontSize: Math.min(50, 235 / firstName.length) }}
              className="story-display tracking-tight"
            >
              {firstName}
            </text>
          </g>
        </g>
      </svg>
      <span className="absolute top-1/2 left-5 -translate-y-1/2 sm:left-8">
        {[t('banner.first'), t('banner.second')].map((line) => (
          // It hides the line until it comes up
          <span
            key={line}
            className="block overflow-hidden pb-[0.08em] text-4xl max-[380px]:text-3xl sm:text-5xl"
          >
            <span data-line className="block story-display tracking-tight whitespace-nowrap">
              {line}
            </span>
          </span>
        ))}
        <span
          data-text
          className="mt-2 block max-w-[19ch] text-sm leading-snug font-medium sm:max-w-[30ch] sm:text-base"
        >
          {isOnlyOne ? t('banner.text') : name}
        </span>
      </span>
    </button>
  );
}

/** With more, the sticks would be on top of each other. */
const MAX_STICKS = 36;

/** Part of the turn, up and to the left, where a stick is seen whole. */
const VISIBLE_PLACE = 0.86;

/**
 * The editions with data, the closest ones to the person's when there are many, in order around the
 * drum. It starts where the ones of the person end up in
 * sight. When the page does not know the editions, only the ones of the person.
 */
function useEditionYears(years: number[]): number[] {
  const totals = useStoryTotals();
  if (!totals) return years;

  const { startYear, endYear, missingYears } = totals;
  const editions = Array.from(
    { length: endYear - startYear + 1 },
    (_, index) => startYear + index
  ).filter((year) => !missingYears.includes(year));

  const middle = editions.indexOf(years[Math.floor(years.length / 2)]);
  const lastStart = Math.max(0, editions.length - MAX_STICKS);
  const start = Math.min(lastStart, Math.max(0, middle - MAX_STICKS / 2));
  const shown = editions.slice(start, start + MAX_STICKS);

  const place = Math.round(shown.length * VISIBLE_PLACE);
  return shown.map((_, index) => shown.at((index + middle - start - place) % shown.length)!);
}
