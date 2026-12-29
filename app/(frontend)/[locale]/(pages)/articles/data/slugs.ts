import type { Locale } from '@/app/types/locale';

export const articleSlugs = {
  'tamborradata-story-como-una-linea-en-una-lista-se-convierte-en-tu-historia': {
    es: 'tamborradata-story-como-una-linea-en-una-lista-se-convierte-en-tu-historia',
    en: 'tamborradata-story-how-a-line-in-a-list-becomes-your-story',
    eu: 'tamborradata-story-zerrenda-bateko-lerro-bat-zure-historia-nola-bihurtzen-den',
  },
  'cada-vez-es-mas-dificil-llamarse-como-los-demas': {
    es: 'cada-vez-es-mas-dificil-llamarse-como-los-demas',
    en: 'it-is-getting-harder-to-share-a-name-with-anyone-else',
    eu: 'gero-eta-zailagoa-da-besteen-izen-bera-izatea',
  },
  'detras-de-cada-dato-hay-una-historia-y-un-problema-que-resolver': {
    es: 'detras-de-cada-dato-hay-una-historia-y-un-problema-que-resolver',
    en: 'behind-every-piece-of-data-there-is-a-story-and-a-problem-to-solve',
    eu: 'datu-bakoitzaren-atzean-istorio-bat-dago-eta-konpondu-beharreko-arazo-bat',
  },
  'donostia-cambia-de-nombres-pero-conserva-sus-apellidos': {
    es: 'donostia-cambia-de-nombres-pero-conserva-sus-apellidos',
    en: 'donostia-changes-its-names-but-keeps-its-surnames',
    eu: 'donostiak-izenak-aldatzen-ditu-baina-abizenak-gordetzen-ditu',
  },
  'del-puesto-73-al-primero-como-nora-se-extendio-por-la-tamborrada-infantil': {
    es: 'del-puesto-73-al-primero-como-nora-se-extendio-por-la-tamborrada-infantil',
    en: 'from-73rd-place-to-first-how-nora-spread-across-the-tamborrada-infantil',
    eu: '73-postutik-lehenengora-nora-nola-zabaldu-zen-haurren-danborradan',
  },
  'como-de-fiables-son-los-datos-de-tamborradata': {
    es: 'como-de-fiables-son-los-datos-de-tamborradata',
    en: 'how-reliable-is-tamborradata-data',
    eu: 'zein-fidagarriak-dira-tamborradataren-datuak',
  },
} as const satisfies Record<string, Record<Locale, string>>;

export type ArticleId = keyof typeof articleSlugs;

const articleIds = Object.keys(articleSlugs) as ArticleId[];

export function getArticleIds(): ArticleId[] {
  return articleIds;
}

export function getSlug(id: ArticleId, locale: Locale): string {
  return articleSlugs[id][locale];
}

export function getSlugs(id: ArticleId): Record<Locale, string> {
  return articleSlugs[id];
}

export function getIdBySlug(locale: Locale, slug: string): ArticleId | undefined {
  return articleIds.find((id) => articleSlugs[id][locale] === slug);
}

export function getIdByAnySlug(slug: string): ArticleId | undefined {
  return articleIds.find((id) => Object.values<string>(articleSlugs[id]).includes(slug));
}

export function getArticleHrefs(id: ArticleId): Record<Locale, string> {
  const { es, en, eu } = articleSlugs[id];
  return { es: `/articles/${es}`, en: `/articles/${en}`, eu: `/articles/${eu}` };
}
