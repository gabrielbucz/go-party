import type { DiscoverItem } from '../../services/discover';

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatAdmission(type: string, price: number | null) {
  if (type === 'FREE') return 'Grátis';
  const value = price !== null ? `R$ ${price.toFixed(0)}` : '';
  if (type === 'COVER') return `Couvert ${value}`.trim();
  return value || 'Entrada';
}

export function DiscoverCard({ item }: { item: DiscoverItem }) {
  // 3. Apenas Promoção — faixa compacta sem competir com os shows
  if (item.kind === 'PROMO_ONLY') {
    const promo = item.promotions[0];
    if (!promo) return null;

    return (
      <article className="border-b border-[var(--line)] py-4">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-[11px] font-semibold tracking-widest text-[var(--accent)] uppercase">
            Promo · {item.place.name}
          </span>
          <span className="shrink-0 text-xs text-[var(--muted)]">
            até {formatTime(promo.validUntil)}
          </span>
        </div>

        <h3 className="font-display mt-1 text-lg font-semibold leading-tight text-[var(--ink)]">
          {promo.title}
        </h3>

        <p className="mt-1 text-xs text-[var(--muted)]">
          {promo.description ? `${promo.description} · ` : ''}
          {item.place.neighborhood}
        </p>
      </article>
    );
  }

  // 1. Show + Promoção  |  2. Apenas Show
  const show = item.show!;
  const primaryPromo = item.promotions[0];
  const isLive = item.bucket === 'LIVE';

  return (
    <article className="border-b border-[var(--line)] py-5">
      {/* Linha superior: horário / status + valor */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs font-medium tracking-wide uppercase">
          {isLive ? (
            <span className="bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--accent-ink)]">
              Agora
            </span>
          ) : (
            <span className="text-[var(--muted)]">
              {formatTime(show.startTime)} – {formatTime(show.endTime)}
            </span>
          )}

          {isLive && (
            <span className="text-[var(--muted)]">
              até {formatTime(show.endTime)}
            </span>
          )}
        </div>

        <span className="font-display text-sm font-semibold text-[var(--ink)]">
          {formatAdmission(show.admissionType, show.admissionPrice)}
        </span>
      </div>

      {/* Título com presença de cartaz */}
      <h3 className="font-display mt-2 text-2xl font-bold leading-none tracking-tight text-[var(--ink)]">
        {show.title}
      </h3>

      {/* Local + bairro + estilo */}
      <p className="mt-2 text-sm text-[var(--muted)]">
        <span className="font-medium text-[var(--ink)]">{item.place.name}</span>
        {' · '}
        {item.place.neighborhood}
        {show.genres.length > 0 && ` · ${show.genres.join(', ')}`}
      </p>

      {/* Faixa sólida de promoção só para SHOW_WITH_PROMO */}
      {item.kind === 'SHOW_WITH_PROMO' && primaryPromo && (
        <div className="mt-3 flex items-baseline justify-between gap-3 border-l-2 border-[var(--accent)] bg-[var(--surface)] px-3 py-2 text-xs">
          <span className="font-medium text-[var(--ink)]">
            {primaryPromo.title}
          </span>
          <span className="shrink-0 text-[var(--muted)]">
            até {formatTime(primaryPromo.validUntil)}
          </span>
        </div>
      )}
    </article>
  );
}