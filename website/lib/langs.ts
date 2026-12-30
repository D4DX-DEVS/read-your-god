export const LANGS = ['en', 'ml', 'hi', 'ur'] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_INFO: Record<Lang, { native: string; short: string; dir: 'ltr' | 'rtl'; font: string }> = {
  en: { native: 'English', short: 'EN', dir: 'ltr', font: 'font-en' },
  ml: { native: 'മലയാളം', short: 'മ', dir: 'ltr', font: 'font-ml' },
  hi: { native: 'हिन्दी', short: 'हि', dir: 'ltr', font: 'font-hi' },
  ur: { native: 'اردو', short: 'اردو', dir: 'rtl', font: 'font-ur' },
};

export const hasLang = (value: string): value is Lang => (LANGS as readonly string[]).includes(value);
