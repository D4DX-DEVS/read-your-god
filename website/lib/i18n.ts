import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import en from '@/content/i18n/en.json';
import ml from '@/content/i18n/ml.json';
import hi from '@/content/i18n/hi.json';
import ur from '@/content/i18n/ur.json';
import { hasLang, type Lang } from './langs';

export type Strings = typeof en;

const DICTS: Record<Lang, Strings> = { en, ml, hi, ur };

export const getStrings = (lang: Lang): Strings => DICTS[lang];

/** Reads the [lang] route param; unknown languages are a 404. */
export async function langOf(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  return lang;
}

/** generateMetadata for a page whose title is one UI string. */
export const titleFrom =
  (key: keyof Strings) =>
  async ({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> => {
    const { lang } = await params;
    return hasLang(lang) ? { title: DICTS[lang][key] } : {};
  };

/** The few strings a client component needs, so the page does not ship all of them. */
export const pick = <K extends keyof Strings>(s: Strings, keys: K[]) => Object.fromEntries(keys.map((k) => [k, s[k]])) as Pick<Strings, K>;
