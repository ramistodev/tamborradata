import type { ReactNode } from 'react';
import { Link } from '@/app/(frontend)/i18n/navigation';

/** `**bold**`, `*accent*` and `[text](/page)`, only for pages of the website. */
const TOKEN = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\((\/[^)]*)\)/g;

export function RichText({ text }: { text: string }) {
  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (const match of text.matchAll(TOKEN)) {
    const start = match.index ?? 0;

    if (start > cursor) {
      nodes.push(text.slice(cursor, start));
    }

    const [, bold, accent, label, href] = match;
    if (bold) {
      nodes.push(
        <strong key={start} className="font-semibold text-text">
          {bold}
        </strong>
      );
    } else if (accent) {
      nodes.push(
        <em key={start} className="not-italic text-accent">
          {accent}
        </em>
      );
    } else {
      nodes.push(
        <Link
          key={start}
          href={href}
          className="text-accent underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {label}
        </Link>
      );
    }
    cursor = start + match[0].length;
  }

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return <>{nodes}</>;
}
