import { FastifyInstance } from 'fastify';
import { prisma } from '../lib/prisma';
import { getShowStatus } from '../lib/show-status';
import { listShowsQuerySchema } from '../schemas/show.schema';

export async function showsRoutes(app: FastifyInstance) {
  app.get('/shows', async (request, reply) => {
    const query = listShowsQuerySchema.safeParse(request.query);

    if (!query.success) {
      return reply.status(400).send({ error: 'Filtro inválido', details: query.error.flatten() });
    }

    const now = new Date();

    const shows = await prisma.show.findMany({
      include: {
        place: {
          include: {
            promotions: {
              where: {
                endsAt: { gte: now },
              },
              orderBy: { startsAt: 'asc' },
            },
          },
        },
      },
      orderBy: { startTime: 'asc' },
    });

    const enrichedShows = shows.map((show) => ({
      ...show,
      status: getShowStatus(show.startTime, show.endTime, now),
    }));

    if (query.data.status) {
      return enrichedShows.filter((show) => show.status === query.data.status);
    }

    return enrichedShows;
  });
}