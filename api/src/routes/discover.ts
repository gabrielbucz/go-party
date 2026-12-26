import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { prisma } from '../lib/prisma'; // ajuste se seu PrismaClient estiver em outro caminho

type TimeBucket = 'LIVE' | 'TODAY' | 'WEEKEND' | 'UPCOMING';
type CardKind = 'SHOW_WITH_PROMO' | 'SHOW_ONLY' | 'PROMO_ONLY';

const PRIORITY_WEIGHT: Record<CardKind, number> = {
  SHOW_WITH_PROMO: 1,
  SHOW_ONLY: 2,
  PROMO_ONLY: 3,
};

function getTimeBucket(startTime: Date, endTime: Date, now: Date): TimeBucket {
  if (now >= startTime && now <= endTime) {
    return 'LIVE';
  }

  const isSameDay =
    startTime.getFullYear() === now.getFullYear() &&
    startTime.getMonth() === now.getMonth() &&
    startTime.getDate() === now.getDate();

  if (isSameDay && startTime > now) {
    return 'TODAY';
  }

  // Fim de semana atual (sexta 18h até domingo 23:59)
  const day = startTime.getDay(); // 0 = dom, 5 = sex, 6 = sáb
  const diffDays = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  const isCurrentWeekend =
    diffDays > 0 &&
    diffDays <= 6 &&
    (day === 6 || day === 0 || (day === 5 && startTime.getHours() >= 18));

  if (isCurrentWeekend) {
    return 'WEEKEND';
  }

  return 'UPCOMING';
}

export async function discoverRoutes(app: FastifyInstance) {
  // GET /cities — Lista cidades com pelo menos 1 local verificado
  app.get('/cities', async () => {
    const rows = await prisma.place.findMany({
      where: { verificationStatus: 'VERIFIED' },
      select: { city: true },
      distinct: ['city'],
      orderBy: { city: 'asc' },
    });

    return {
      cities: rows.map((r) => r.city),
    };
  });

  // GET /discover?city=Guarapuava
  app.get('/discover', async (request, reply) => {
    const querySchema = z.object({
      city: z.string().min(1, 'Informe uma cidade'),
    });

    const parsed = querySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({ error: parsed.error.flatten() });
    }

    const { city } = parsed.data;
    const now = new Date();

    const places = await prisma.place.findMany({
      where: {
        city: { equals: city, mode: 'insensitive' },
        verificationStatus: 'VERIFIED',
      },
      include: {
        shows: {
          where: { endTime: { gte: now } },
          orderBy: { startTime: 'asc' },
        },
        promotions: {
          where: { validUntil: { gte: now } },
          orderBy: { validUntil: 'asc' },
        },
      },
    });

    const items: any[] = [];

    for (const place of places) {
      const placeSummary = {
        id: place.id,
        name: place.name,
        neighborhood: place.neighborhood,
        city: place.city,
        address: place.address,
        openingHours: place.openingHours,
      };

      const activePromos = place.promotions.map((p) => ({
        id: p.id,
        title: p.title,
        description: p.description,
        validUntil: p.validUntil.toISOString(),
      }));

      if (place.shows.length > 0) {
        // Cada show vira um card; se o local tem promoção ativa, vira combo (SHOW_WITH_PROMO)
        for (const show of place.shows) {
          const bucket = getTimeBucket(show.startTime, show.endTime, now);
          const kind: CardKind =
            activePromos.length > 0 ? 'SHOW_WITH_PROMO' : 'SHOW_ONLY';

          items.push({
            id: `show-${show.id}`,
            kind,
            priority: PRIORITY_WEIGHT[kind],
            bucket,
            sortTime: show.startTime.getTime(),
            place: placeSummary,
            show: {
              id: show.id,
              title: show.title,
              description: show.description,
              startTime: show.startTime.toISOString(),
              endTime: show.endTime.toISOString(),
              genres: show.genres,
              admissionType: show.admissionType,
              admissionPrice: show.admissionPrice
                ? Number(show.admissionPrice)
                : null,
            },
            promotions: activePromos,
          });
        }
      } else if (activePromos.length > 0) {
        // Local sem show futuro, mas com promoção ativa -> PROMO_ONLY em LIVE
        items.push({
          id: `promo-place-${place.id}`,
          kind: 'PROMO_ONLY' as CardKind,
          priority: PRIORITY_WEIGHT.PROMO_ONLY,
          bucket: 'LIVE' as TimeBucket,
          sortTime: place.promotions[0].validUntil.getTime(),
          place: placeSummary,
          show: null,
          promotions: activePromos,
        });
      }
    }

    // Ordena por prioridade (1 > 2 > 3) e depois horário mais próximo
    items.sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority;
      return a.sortTime - b.sortTime;
    });

    // Agrupa por janela de tempo
    const grouped = {
      LIVE: items.filter((i) => i.bucket === 'LIVE'),
      TODAY: items.filter((i) => i.bucket === 'TODAY'),
      WEEKEND: items.filter((i) => i.bucket === 'WEEKEND'),
      UPCOMING: items.filter((i) => i.bucket === 'UPCOMING'),
    };

    return {
      city,
      generatedAt: now.toISOString(),
      items,
      grouped,
    };
  });
}