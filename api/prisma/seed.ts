import {
  PrismaClient,
  Role,
  AdmissionType,
  VerificationStatus,
} from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const now = new Date();
  const minutesFromNow = (min: number) =>
    new Date(now.getTime() + min * 60 * 1000);
  const hoursFromNow = (h: number) =>
    new Date(now.getTime() + h * 60 * 60 * 1000);

  // Limpa dados antigos na ordem correta para evitar erro de FK
  await prisma.favorite.deleteMany();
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
      city: 'Guarapuava',
      openingHours: '18:00 - 02:00',
      openingDays: ['QUA', 'QUI', 'SEX', 'SAB', 'DOM'],
      verificationStatus: VerificationStatus.VERIFIED,
      verifiedAt: now,
      ownerId: owner.id,
      shows: {
        create: [
          {
            title: 'Noite Clássicos do Rock',
            description: 'Banda Horizonte — Rock nacional e internacional ao vivo.',
            startTime: minutesFromNow(-30), // começou há 30 min -> LIVE
            endTime: minutesFromNow(90),    // termina daqui 1h30
            genres: ['Rock'],
            admissionPrice: 20.0,
            admissionType: AdmissionType.ENTRY,
          },
          {
            title: 'Especial Charlie Brown Jr.',
            description: 'Tributo Caiçara — Show tributo com abertura da casa às 18h.',
            startTime: hoursFromNow(24),    // amanhã -> UPCOMING
            endTime: hoursFromNow(26),
            genres: ['Rock'],
            admissionPrice: 25.0,
            admissionType: AdmissionType.ENTRY,
          },
        ],
      },
      promotions: {
        create: [
          {
            title: 'Balde de Cerveja (5 un.) por R$ 49,90',
            description: 'Válido até as 21:00',
            validUntil: hoursFromNow(3),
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
      city: 'Guarapuava',
      openingHours: '17:00 - 00:00',
      openingDays: ['TER', 'QUA', 'QUI', 'SEX', 'SAB'],
      verificationStatus: VerificationStatus.VERIFIED,
      verifiedAt: now,
      ownerId: owner.id,
      shows: {
        create: [
          {
            title: 'Pagode de Mesa',
            description: 'Grupo Resenha — Couvert artístico cobrado na mesa.',
            startTime: hoursFromNow(3),     // mais tarde hoje -> TODAY
            endTime: hoursFromNow(5),
            genres: ['Pagode', 'Samba'],
            admissionPrice: 15.0,
            admissionType: AdmissionType.COVER,
          },
        ],
      },
      promotions: {
        create: [
          {
            title: 'Double Caipirinha',
            description: 'Peça uma e leve duas durante o happy hour',
            validUntil: hoursFromNow(4),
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