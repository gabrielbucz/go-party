# Go Party — Contexto do Projeto

App mobile-first (PWA) que conecta pessoas procurando rolê a bares, pubs e casas noturnas locais.

## Stack & Estrutura
- Monorepo em `C:\projetos\go-party`
- `api/`: Fastify + TypeScript + Zod + Prisma 6 + PostgreSQL 16 (Docker Compose)
- `web/`: React (Vite) + Tailwind CSS + TypeScript (PWA)
- Convenção do banco: nomes de tabelas em minúsculo com `@@map` (`users`, `places`, `shows`, `promotions`, `favorites`).
- Não recriar `prisma.config.ts` (o projeto usa `prisma/schema.prisma` + `.env` padrão).

## Regras de Negócio (v1.0)
- **Descoberta por cidade:** usuários selecionam a cidade (`?city=`, salvo em `localStorage`) e veem apenas estabelecimentos com `verificationStatus: 'VERIFIED'`.
- **Verificação de propriedade:** ao cadastrar um bar (`POST /places`), ele nasce como `PENDING` com um `verificationCode` (ex.: `GP-4829`) para validação via Instagram/WhatsApp oficial.
- **Sem pagamentos no app (apenas informativo):** o Go Party **não** processa pagamentos, venda de ingressos, QR codes ou checkout. Os campos `admissionType` (`FREE`, `ENTRY` ou `COVER`, mutuamente exclusivos) e `admissionPrice` servem exclusivamente para informar ao usuário o valor cobrado **no local**.
- **Programação em lote:** proprietários podem cadastrar a agenda inteira do mês de uma vez (`POST /shows/batch` com `createMany`).
- **Promoções independentes:** uma `Promotion` pode ser vinculada a um `Show` (`showId` preenchido) ou valer só para o bar (`showId: null`).
- **Feed (`Acontecendo agora`):** lista bares abertos com show em andamento, bares abertos só com promoção, ou bares apenas abertos.

## Fora do Escopo (v1.0)
- Pagamentos, gateway, venda de ingressos, QR codes ou carteira digital.
- Integração com mapas/GPS obrigatório (a seleção de cidade é manual).

## Segurança (AppSec)
- Autenticação via `bcryptjs` + `@fastify/jwt` (payload com `userId` e `role`).
- Nunca confiar em `ownerId` ou `role` vindos do body da requisição.
- Sempre validar ownership (`place.ownerId === request.user.id`) em rotas de criação/edição/exclusão para prevenir IDOR.
- Validar todos os inputs com Zod.

## Estilo de UI
- Tema claro, cards brancos sobre `slate-50`, bordas sutis, `rounded-2xl`.
- Cores de destaque: verde esmeralda (`Acontecendo agora`), azul céu (`Em breve`), âmbar (promoções).
- Idioma da interface: `pt-BR`.