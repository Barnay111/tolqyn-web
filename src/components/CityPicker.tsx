import { useEffect, useMemo, useRef, useState } from 'react';
import { useCT } from '../cabinetTexts';
import { cityName, LOCALE, useLang } from '../i18n';
import { CITY_NAMES } from '../cityNames';
import type { City } from '../types';

// "Ақ" finds "Акколь" and back: Kazakh letters are matched as their Russian look-alikes
const KK: Record<string, string> = { ә: 'а', ғ: 'г', қ: 'к', ң: 'н', ө: 'о', ұ: 'у', ү: 'у', һ: 'х', і: 'и', ё: 'е', й: 'и' };
const norm = (s: string) => s.toLowerCase().replace(/[әғқңөұүһіёй]/g, (ch) => KK[ch]).replace(/[\s\-‑]/g, '');

interface Props {
  cities: City[];
  value: string | null;
  counts: Record<string, number> | undefined;
  onChange: (id: string) => void;
}

/** City dropdown with a search field. Cities with events go first, each group in alphabetical order. */
export function CityPicker({ cities, value, counts, onChange }: Props) {
  const T = useCT();
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const current = cities.find((c) => c.id === value);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const found = useMemo(() => {
    const nq = norm(q.trim());
    const match = (c: City) => {
      if (!nq) return true;
      const extra = CITY_NAMES[c.code];
      return [c.name, extra?.kk, extra?.en].some((n) => n && norm(n).includes(nq));
    };
    // names starting with the query first, then the rest of the matches
    const starts = (c: City) => {
      const extra = CITY_NAMES[c.code];
      return [c.name, extra?.kk, extra?.en].some((n) => n && norm(n).startsWith(nq));
    };
    // strictly alphabetical by the name shown in the current language
    const all = cities.filter(match).sort((a, b) => cityName(a, lang).localeCompare(cityName(b, lang), LOCALE[lang]));
    const list = nq ? [...all.filter(starts), ...all.filter((c) => !starts(c))] : all;
    const has = (c: City) => (counts?.[c.id] ?? 0) > 0;
    return { withEvents: list.filter(has), rest: list.filter((c) => !has(c)) };
  }, [cities, counts, q, lang]);

  const pick = (id: string) => {
    onChange(id);
    setOpen(false);
    setQ('');
  };

  const item = (c: City) => (
    <li key={c.id}>
      <button type="button" className={c.id === value ? 'active' : ''} onClick={() => pick(c.id)}>
        <span>{cityName(c, lang)}</span>
        {(counts?.[c.id] ?? 0) > 0 && <span className="side-count">{counts![c.id]}</span>}
      </button>
    </li>
  );

  return (
    <div className="city-picker" ref={ref}>
      <button type="button" className="city-picker-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span>{current ? cityName(current, lang) : T.admin.city}</span>
        <span className={`lang-caret ${open ? 'up' : ''}`} aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="city-picker-pop">
          <input
            autoFocus
            className="search-input"
            placeholder={T.admin.citySearch}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const first = found.withEvents[0] ?? found.rest[0];
                if (first) pick(first.id);
              }
            }}
          />
          <ul className="city-picker-list">
            {found.withEvents.length > 0 && <li className="city-picker-group">{T.admin.withEvents}</li>}
            {found.withEvents.map(item)}
            {found.withEvents.length > 0 && found.rest.length > 0 && (
              <li className="city-picker-group">{T.admin.otherCities}</li>
            )}
            {found.rest.map(item)}
            {found.withEvents.length + found.rest.length === 0 && <li className="muted small pad">{T.admin.noCity}</li>}
          </ul>
        </div>
      )}
    </div>
  );
}
