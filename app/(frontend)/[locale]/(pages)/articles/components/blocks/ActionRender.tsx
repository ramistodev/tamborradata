import { Link } from '@/app/(frontend)/i18n/navigation';
import { buttonStyles } from '@/app/(frontend)/[locale]/components/ui/Button';
import type { ActionBlock } from '../../types/article.types';

export function ActionRender({ block }: { block: ActionBlock }) {
  return (
    <Link href={block.href} className={buttonStyles()}>
      {block.label}
    </Link>
  );
}
