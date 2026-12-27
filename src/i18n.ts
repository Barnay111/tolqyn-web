import { useEffect, useState } from 'react';
import { CITY_NAMES } from './cityNames';

export type Lang = 'ru' | 'kk' | 'en';

export const LANGS: { code: Lang; short: string; name: string }[] = [
  { code: 'ru', short: 'RU', name: 'Русский' },
  { code: 'kk', short: 'KZ', name: 'Қазақша' },
  { code: 'en', short: 'EN', name: 'English' },
];

const KEY = 'tolqyn.lang';
const listeners = new Set<(l: Lang) => void>();

const isLang = (v: string | null): v is Lang => v === 'ru' || v === 'kk' || v === 'en';

function initial(): Lang {
  // ?lang=kk in a link picks the language and remembers it
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (isLang(fromUrl)) {
    localStorage.setItem(KEY, fromUrl);
    return fromUrl;
  }
  const saved = localStorage.getItem(KEY);
  if (saved === 'ru' || saved === 'kk' || saved === 'en') return saved;
  const nav = (navigator.language || 'ru').toLowerCase();
  if (nav.startsWith('kk')) return 'kk';
  if (nav.startsWith('en')) return 'en';
  return 'ru';
}

let current: Lang = initial();
document.documentElement.lang = current;

export function getLang() {
  return current;
}

export function setLang(lang: Lang) {
  if (lang === current) return;
  current = lang;
  localStorage.setItem(KEY, lang);
  document.documentElement.lang = lang;
  listeners.forEach((fn) => fn(lang));
}

/** Current site language; the component re-renders when it changes. */
export function useLang(): Lang {
  const [lang, set] = useState(current);
  useEffect(() => {
    listeners.add(set);
    return () => {
      listeners.delete(set);
    };
  }, []);
  return lang;
}

export const LOCALE: Record<Lang, string> = { ru: 'ru-RU', kk: 'kk-KZ', en: 'en-GB' };

/** Privacy and terms exist as privacy.html, privacy-kk.html, privacy-en.html; delete-account is Russian only. */
const TRANSLATED_LEGAL = ['/legal/privacy.html', '/legal/terms.html'];
export function legalHref(path: string, lang: Lang) {
  return lang === 'ru' || !TRANSLATED_LEGAL.includes(path) ? path : path.replace(/\.html$/, `-${lang}.html`);
}

const CATEGORY: Record<string, { kk: string; en: string }> = {
  cinema: { kk: 'Кино', en: 'Cinema' },
  concerts: { kk: 'Концерттер', en: 'Concerts' },
  culture: { kk: 'Мәдениет', en: 'Culture' },
  'it-tech': { kk: 'IT және инновациялар', en: 'IT & Innovation' },
  education: { kk: 'Білім мен ғылым', en: 'Education' },
  business: { kk: 'Бизнес', en: 'Business' },
  sports: { kk: 'Спорт', en: 'Sports' },
};

/** Server names are Russian; other languages are looked up by code. */
export function categoryName(c: { code: string; name: string }, lang: Lang) {
  return lang === 'ru' ? c.name : (CATEGORY[c.code]?.[lang] ?? c.name);
}

export function cityName(c: { code: string; name: string }, lang: Lang) {
  return lang === 'ru' ? c.name : (CITY_NAMES[c.code]?.[lang] ?? c.name);
}
