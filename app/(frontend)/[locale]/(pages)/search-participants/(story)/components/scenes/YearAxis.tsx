/** Labels that fit side by side on a phone. */
const MAX_LABELS = 12;

/** Two digits per year. On a phone, only some of them when there are many. */
export function YearAxis({ years }: { years: string[] }) {
  const step = Math.ceil(years.length / MAX_LABELS);

  return (
    <div aria-hidden="true" className="flex pt-2 text-xs story-display text-text-secondary">
      {years.map((year, index) => (
        <span
          key={year}
          className={`flex min-w-0 flex-1 justify-center ${index % step === 0 ? '' : 'max-sm:invisible'}`}
        >
          ’{year.slice(-2)}
        </span>
      ))}
    </div>
  );
}
