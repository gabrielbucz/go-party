import { PrismaClient, Role, PriceType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const now = new Date();
  const minutesFromNow = (min: number) => new Date(now.getTime() + min * 60 * 1000);
  const hoursFromNow = (h: number) => new Date(now.getTime() + h * 60 * 60 * 1000);

  // Limpa dados antigos para poder rodar o seed mais de uma vez sem duplicar
  await prisma.promotion.deleteMany();
  await prisma.show.deleteMany();
  await prisma.place.deleteMany();
  await prisma.user.deleteMany();

  // 1. Dono de exemplo
  const owner = await prisma.user.create({
    data: {
      name: 'Carlos (Dono do Bar)',
      email: 'carlos@goparty.dev',
      passwordHash: 'hash_temporario_para_seed',
      role: Role.OWNER,
    },
  });

  // 2. Locais + Shows + Promoções
  await prisma.place.create({
    data: {
      name: 'Quintal do Rock',
      address: 'Rua XV de Novembro, 123',
      neighborhood: 'Centro',
      openingTime: '18:00',
      closingTime: '02:00',
      openDays: 'Qua a Dom',
      ownerId: owner.id,
      shows: {
        create: [
          {
            title: 'Noite Clássicos do Rock',
            artist: 'Banda Horizonte',
            startTime: minutesFromNow(-30), // começou há 30 min -> LIVE
            endTime: minutesFromNow(90),    // termina daqui 1h30
            entryPrice: 20.0,
            priceType: PriceType.ENTRY,
            description: 'Rock nacional e internacional ao vivo.',
          },
          {
            title: 'Especial Charlie Brown Jr.',
            artist: 'Tributo Caiçara',
            startTime: hoursFromNow(24),    // amanhã -> UPCOMING
            endTime: hoursFromNow(26),
            entryPrice: 25.0,
            priceType: PriceType.ENTRY,
            description: 'Show tributo com abertura da casa às 18h.',
          },
        ],
      },
      promotions: {
        create: [
          {
            title: 'Balde de Cerveja (5 un.) por R$ 49,90',
            description: 'Válido até as 21:00',
            startsAt: minutesFromNow(-60),
            endsAt: hoursFromNow(3),
          },
        ],
      },
    },
  });

  await prisma.place.create({
    data: {
      name: 'Boteco da Esquina',
      address: 'Av. Manoel Ribas, 456',
      neighborhood: 'Jardim das Américas',
      openingTime: '17:00',
      closingTime: '00:00',
      openDays: 'Ter a Sáb',
      ownerId: owner.id,
      shows: {
        create: [
          {
            title: 'Pagode de Mesa',
            artist: 'Grupo Resenha',
            startTime: hoursFromNow(3),     // mais tarde hoje -> TODAY
            endTime: hoursFromNow(5),
            entryPrice: 15.0,
            priceType: PriceType.COVER,
            description: 'Couvert artístico cobrado na mesa.',
          },
        ],
      },
      promotions: {
        create: [
          {
            title: 'Double Caipirinha',
            description: 'Peça uma e leve duas durante o happy hour',
            startsAt: minutesFromNow(-30),
            endsAt: hoursFromNow(4),
          },
        ],
      },
    },
  });

  console.log('Seed finalizado com sucesso!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });