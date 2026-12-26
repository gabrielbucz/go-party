import Fastify from 'fastify';
import cors from '@fastify/cors';
import { showsRoutes } from './routes/shows.routes';
import { discoverRoutes } from './routes/discover';


const app = Fastify({ logger: true });

async function bootstrap() {
  await app.register(cors, {
    origin: true,
  });

  app.get('/health', async () => ({ status: 'ok', service: 'go-party-api' }));

  await app.register(discoverRoutes);

  const port = Number(process.env.PORT) || 3333;
  await app.listen({ port, host: '0.0.0.0' });
}

bootstrap().catch((err) => {
  app.log.error(err);
  process.exit(1);
});