'use client';
import { Link, usePathname } from '@/app/(frontend)/i18n/navigation';
import { PeriodResponse } from '../../../../../types/api/period.types';
import { StatisticsMenu } from './StatisticsMenu';
import { LanguageSwitcher } from './LanguageSwitcher';
import Image from 'next/image';

export function DesktopMenu({ periods }: { periods: PeriodResponse[] }) {
  const pathname = usePathname();

  return (
    <>
      {/* Brand */}
      <div className="absolute top-1/2 left-5 -translate-y-1/2 ">
        <Link
          href="/"
          aria-current={pathname.length === 1 ? 'page' : undefined}
          className={`flex items-center gap-3 rounded-sm font-mono text-base lg:text-lg font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${pathname.length === 1 ? 'text-accent cursor-default' : 'hover:text-accent-dim'}`}
        >
          <Image src="/logo-48x32.webp" alt="" width={48} height={32} className="h-6 w-auto" />
          <span className="sr-only lg:not-sr-only lg:block">Tamborradata</span>
        </Link>
      </div>

      <StatisticsMenu periods={periods} />

      <div className="absolute top-1/2 right-5 -translate-y-1/2">
        <LanguageSwitcher />
      </div>
    </>
  );
}
