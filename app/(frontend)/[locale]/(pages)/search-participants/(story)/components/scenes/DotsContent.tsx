interface DotsContentProps {
  total: number;
  highlighted: number;
}

const GOLDEN_RATIO = 0.618034;

/** Positions far from each other but without a visible pattern, like people in a crowd. */
function spread(amount: number, total: number): Set<number> {
  const positions = new Set<number>();
  for (let i = 1; positions.size < Math.min(amount, total); i++) {
    positions.add(Math.floor(((i * GOLDEN_RATIO) % 1) * total));
  }
  return positions;
}

/** A dot per participant of the school. The scene title says the same with words. */
export function DotsContent({ total, highlighted }: DotsContentProps) {
  const mine = spread(highlighted, total);
  const size = total > 120 ? 'size-3 sm:size-3.5' : 'size-4 sm:size-6';

  return (
    <div aria-hidden="true" className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
      {Array.from({ length: total }, (_, index) =>
        mine.has(index) ? (
          <span
            key={index}
            data-mine
            className={`${size} scale-150 rounded-full bg-accent ring-4 ring-accent-glow`}
          />
        ) : (
          <span key={index} data-dot className={`${size} rounded-full bg-border-strong`} />
        )
      )}
    </div>
  );
}
