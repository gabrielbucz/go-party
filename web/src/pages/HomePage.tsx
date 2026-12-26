import { useEffect, useState } from 'react';
import {
  fetchCities,
  fetchDiscover,
  type DiscoverResponse,
  type TimeBucket,
} from '../services/discover';
import { DiscoverCard } from '../components/discover/DiscoverCard';

type FilterChip = 'ALL' | TimeBucket;

const SECTION_TITLES: Record<TimeBucket, string> = {
  LIVE: 'Agora',
  TODAY: 'Ainda hoje',
  WEEKEND: 'Fim de semana',
  UPCOMING: 'Em breve',
};

const CHIPS: { id: FilterChip; label: string }[] = [
  { id: 'ALL', label: 'Todos' },
  { id: 'LIVE', label: 'Agora' },
  { id: 'TODAY', label: 'Hoje' },
  { id: 'WEEKEND', label: 'Fim de semana' },
  { id: 'UPCOMING', label: 'Em breve' },
];

export function HomePage() {
  const [cities, setCities] = useState<string[]>([]);
  const [selectedCity, setSelectedCity] = useState('Guarapuava');
  const [data, setData] = useState<DiscoverResponse | null>(null);
  const [filter, setFilter] = useState<FilterChip>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCities()
      .then((list) => {
        setCities(list);
        if (list.length > 0 && !list.includes(selectedCity)) {
          setSelectedCity(list[0]);
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!selectedCity) return;
    setLoading(true);
    fetchDiscover(selectedCity)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedCity]);

  const bucketsToShow: TimeBucket[] =
    filter === 'ALL' ? ['LIVE', 'TODAY', 'WEEKEND', 'UPCOMING'] : [filter];

  const hasResults =
    data && bucketsToShow.some((b) => data.grouped[b].length > 0);

  return (
    <main className="mx-auto min-h-screen max-w-md px-5 pt-7 pb-16">
      {/* Cabeçalho editorial */}
      <header className="flex items-end justify-between gap-4 pb-5">
        <h1 className="font-display text-3xl font-bold leading-none tracking-tight text-[var(--ink)]">
          Go Party<span className="text-[var(--accent)]">.</span>
        </h1>

        <select
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          className="cursor-pointer border-b border-[var(--ink)] bg-transparent pb-0.5 text-sm font-medium text-[var(--ink)] outline-none"
        >
          {cities.map((city) => (
            <option key={city} value={city} className="bg-[#171513] text-[#f4efe6]">
              {city}
            </option>
          ))}
        </select>
      </header>

      {/* Navegação por tempo em abas sublinhadas */}
      <nav className="flex flex-wrap gap-x-5 gap-y-2 border-b border-[var(--line)]">
        {CHIPS.map((chip) => {
          const active = filter === chip.id;
          return (
            <button
              key={chip.id}
              onClick={() => setFilter(chip.id)}
              className={`-mb-px cursor-pointer border-b-2 pb-2.5 text-xs font-semibold tracking-wide uppercase transition ${
                active
                  ? 'border-[var(--accent)] text-[var(--ink)]'
                  : 'border-transparent text-[var(--muted)] hover:text-[var(--ink)]'
              }`}
            >
              {chip.label}
            </button>
          );
        })}
      </nav>

      {/* Programação */}
      <div className="mt-6 space-y-8">
        {loading && (
          <p className="py-8 text-sm text-[var(--muted)]">
            Carregando programação…
          </p>
        )}

        {!loading && data && !hasResults && (
          <p className="py-10 text-sm text-[var(--muted)]">
            Nada programado para este período em {selectedCity}.
          </p>
        )}

        {!loading &&
          data &&
          bucketsToShow.map((bucket) => {
            const list = data.grouped[bucket];
            if (list.length === 0) return null;

            return (
              <section key={bucket}>
                <h2 className="mb-1 text-[11px] font-semibold tracking-[0.18em] text-[var(--muted)] uppercase">
                  {SECTION_TITLES[bucket]}
                </h2>
                <div>
                  {list.map((item) => (
                    <DiscoverCard key={item.id} item={item} />
                  ))}
                </div>
              </section>
            );
          })}
      </div>
    </main>
  );
}