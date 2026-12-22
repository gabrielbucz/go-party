import { useEffect, useState } from 'react';

type ShowStatus = 'LIVE' | 'TODAY' | 'UPCOMING' | 'ENDED';

interface Promotion {
  id: string;
  title: string;
  description: string | null;
}

interface Place {
  id: string;
  name: string;
  address: string;
  neighborhood: string;
  openingTime: string;
  closingTime: string;
  openDays: string;
  promotions: Promotion[];
}

interface Show {
  id: string;
  title: string;
  artist: string;
  startTime: string;
  endTime: string;
  entryPrice: string | number;
  priceType: 'ENTRY' | 'COVER';
  description: string | null;
  status: ShowStatus;
  place: Place;
}

const API_URL = 'http://localhost:3333';

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatPriceLabel(price: string | number, priceType: 'ENTRY' | 'COVER') {
  const num = Number(price);
  if (num === 0) return 'Grátis';
  const formatted = num.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
  return priceType === 'COVER' ? `Cover ${formatted}` : `Entrada ${formatted}`;
}

export function App() {
  const [shows, setShows] = useState<Show[]>([]);
  const [activeTab, setActiveTab] = useState<'ALL' | 'LIVE' | 'SOON'>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`${API_URL}/shows`)
      .then((res) => res.json())
      .then((data) => setShows(data))
      .catch((err) => console.error('Erro ao buscar shows:', err))
      .finally(() => setLoading(false));
  }, []);

  const liveShows = shows.filter((s) => s.status === 'LIVE');
  const soonShows = shows.filter((s) => s.status === 'TODAY' || s.status === 'UPCOMING');

  const showLiveSection = activeTab === 'ALL' || activeTab === 'LIVE';
  const showSoonSection = activeTab === 'ALL' || activeTab === 'SOON';

  const renderCard = (show: Show) => {
    const isLive = show.status === 'LIVE';
    const isToday = show.status === 'TODAY';

    return (
      <article
        key={show.id}
        className="flex items-start gap-4 border-b border-slate-100 py-4 last:border-b-0"
      >
        {/* Thumbnail / Imagem placeholder (depois podemos adicionar imageUrl no Prisma) */}
        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 text-3xl shadow-sm">
          {isLive ? '🎸' : '🎤'}
        </div>

        {/* Informações principais */}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="truncate text-base font-semibold text-slate-900">
            {show.title}
          </h3>

          <p className="truncate text-sm text-slate-500">
            {show.place.name}
            {isToday ? ` · Hoje, às ${formatTime(show.startTime)}` : ` · ${show.artist}`}
          </p>

          {/* Badge de Status */}
          <div className="mt-0.5">
            {isLive ? (
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                Aberto · Em andamento
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700">
                Começa em breve
              </span>
            )}
          </div>

          {/* Valor */}
          <p className="mt-0.5 text-sm font-medium text-slate-800">
            {formatPriceLabel(show.entryPrice, show.priceType)}
          </p>

          {/* Promoção ativa (se houver) */}
          {show.place.promotions.length > 0 && (
            <p className="text-xs text-amber-600">
              🔥 {show.place.promotions[0].title}
            </p>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 text-slate-900">
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        {/* Cabeçalho */}
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Descobrir
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Encontre seu próximo rolê.
          </p>

          {/* Dois cards de filtro lado a lado */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              onClick={() => setActiveTab(activeTab === 'LIVE' ? 'ALL' : 'LIVE')}
              className={`rounded-2xl p-4 text-left transition ${activeTab === 'LIVE' || activeTab === 'ALL'
                  ? 'bg-emerald-50/80 ring-1 ring-emerald-200'
                  : 'bg-slate-50 hover:bg-slate-100'
                }`}
            >
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <span className="text-emerald-600">●</span>
                Acontecendo agora
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Lugares abertos e eventos em andamento.
              </p>
            </button>

            <button
              onClick={() => setActiveTab(activeTab === 'SOON' ? 'ALL' : 'SOON')}
              className={`rounded-2xl p-4 text-left transition ${activeTab === 'SOON'
                  ? 'bg-sky-50 ring-1 ring-sky-200'
                  : 'bg-slate-50 hover:bg-slate-100'
                }`}
            >
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <span className="text-slate-600">📅</span>
                Em breve
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Eventos que vão começar.
              </p>
            </button>
          </div>
        </header>

        {/* Listagem */}
        <main className="mt-6">
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-400">
              Carregando eventos...
            </p>
          ) : (
            <>
              {showLiveSection && (
                <section>
                  <h2 className="text-base font-semibold text-slate-900">
                    Acontecendo agora
                  </h2>
                  {liveShows.length === 0 ? (
                    <p className="py-4 text-sm text-slate-400">
                      Nenhum evento acontecendo no momento.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {liveShows.map(renderCard)}
                    </div>
                  )}
                </section>
              )}

              {showSoonSection && (
                <section className={showLiveSection ? 'mt-6' : ''}>
                  <h2 className="text-base font-semibold text-slate-900">
                    Em breve
                  </h2>
                  {soonShows.length === 0 ? (
                    <p className="py-4 text-sm text-slate-400">
                      Nenhum evento programado para breve.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {soonShows.map(renderCard)}
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;