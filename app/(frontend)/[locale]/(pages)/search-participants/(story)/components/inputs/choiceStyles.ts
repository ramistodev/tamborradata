/** Look of a button that is an answer: before answering, the solution, the given one or another. */
export function getChoiceStyles(
  value: string,
  solution: string,
  answer: string | undefined
): string {
  if (answer === undefined) {
    return 'border-border-strong bg-card cursor-pointer hover:border-accent hover:bg-bg-hover active:scale-97';
  }
  if (value === solution) return 'border-accent bg-accent text-bg';
  if (value === answer) return 'border-accent bg-card line-through';
  return 'border-border bg-transparent text-text-secondary';
}
