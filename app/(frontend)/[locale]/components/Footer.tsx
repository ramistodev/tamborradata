import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/app/(frontend)/i18n/navigation';
import {
  authorEmail,
  contactEmail,
  instagramUrl,
  repositoryUrl,
  tiktokUrl,
} from '../config/constants';
import { Icons } from './Icons';
import { BuyMeACoffee } from './ui/BuyMeACoffee';

const linkClass =
  'text-sm text-text-secondary transition-colors hover:text-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent';

const socialClass =
  'inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-text-secondary transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none';

export function Footer() {
  const t = useTranslations('Footer');

  const socials = [
    { href: instagramUrl, label: t('instagram'), Icon: Icons.InstagramIcon },
    { href: tiktokUrl, label: t('tiktok'), Icon: Icons.TikTokIcon },
  ];

  return (
    <footer className="w-full border-t border-border bg-bg-secondary">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-4 py-8 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col items-center gap-4 md:items-start">
          <div className="flex items-center gap-3">
            <Image src="/logo-48x32.webp" alt="" width={48} height={32} className="h-6 w-auto" />
            <span className="font-title text-xl font-bold text-text">Tamborradata</span>
          </div>
          <ul aria-label={t('socialLabel')} className="flex items-center gap-3">
            {socials.map(({ href, label, Icon }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener noreferrer" className={socialClass}>
                  <Icon className="size-5" />
                  <span className="sr-only">
                    {label} {t('newTab')}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <ul className="flex flex-col items-center gap-2 md:items-start">
            {[contactEmail, authorEmail].map((email) => (
              <li key={email}>
                <a
                  href={`mailto:${email}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-2 ${linkClass}`}
                >
                  <Icons.MailIcon className="size-4" />
                  <span>{email}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col items-center gap-4 md:items-end">
          <div className="flex flex-col items-center gap-2 md:items-end">
            <Link href="/privacy-policy" className={linkClass}>
              {t('policyPrivacy')}
            </Link>
            <a
              href={repositoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-2 ${linkClass}`}
            >
              <Icons.GithubIcon className="size-4" />
              <span>{t('openSource')}</span>
            </a>
          </div>
          <BuyMeACoffee />
        </div>
      </div>

      <div className="border-t border-border px-4 py-4">
        <p className="text-center text-sm text-text-secondary">
          {t('copyright', { year: new Date().getFullYear() })}
        </p>
      </div>
    </footer>
  );
}
