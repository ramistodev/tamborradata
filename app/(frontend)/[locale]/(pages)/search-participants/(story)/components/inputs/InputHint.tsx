interface InputHintProps {
  text: string;
  className?: string;
}

/** Says what to do with a question until it is touched. The controls have their own names. */
export function InputHint({ text, className = '' }: InputHintProps) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none rounded-full border-2 border-accent bg-bg/85 px-4 py-1.5 text-base font-bold whitespace-nowrap text-text motion-safe:animate-hint ${className}`}
    >
      {text}
    </span>
  );
}
