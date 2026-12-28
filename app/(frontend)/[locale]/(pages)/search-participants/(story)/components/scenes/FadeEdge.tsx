export const edges = {
  top: 'top',
  bottom: 'bottom',
  left: 'left',
  right: 'right',
} as const;

type Edge = (typeof edges)[keyof typeof edges];

const edgeStyles: Record<Edge, string> = {
  [edges.top]: 'inset-x-0 top-0 bg-linear-to-b',
  [edges.bottom]: 'inset-x-0 bottom-0 bg-linear-to-t',
  [edges.left]: 'inset-y-0 left-0 bg-linear-to-r',
  [edges.right]: 'inset-y-0 right-0 bg-linear-to-l',
};

interface FadeEdgeProps {
  edge: Edge;
  /** Its size, and when it is shown if it is not always. */
  className: string;
}

/** Melts an edge into the background, so it is seen that there is more than what fits. */
export function FadeEdge({ edge, className }: FadeEdgeProps) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-1 from-bg to-transparent ${edgeStyles[edge]} ${className}`}
    />
  );
}
