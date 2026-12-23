# Go Party — Spec-Driven Development (MVP v1.0)

> Especificação técnica e critérios de aceite para desenvolvimento do **Go Party** (PWA mobile-first).
> Este documento é a fonte da verdade para implementações humanas e por agentes de IA (Claude Code).

---

## 1. Objetivo e Escopo

Conectar pessoas procurando rolê a bares, pubs e casas noturnas locais, oferecendo descoberta rápida por cidade, programação ao vivo/futura e promoções ativas.

### No Escopo (v1.0)
- Descoberta pública por cidade (sem exigir login ou GPS).
- Feed com status dinâmico de eventos (`LIVE`, `TODAY`, `UPCOMING`, `ENDED`).
- Bares abertos com show, só com promoção ou apenas abertos.
- Autenticação (`USER` e `OWNER`) com JWT + `bcryptjs`.
- Verificação de propriedade de estabelecimento (`PENDING` → `VERIFIED`).
- Cadastro de programação em lote (agenda do mês inteiro).
- Promoções vinculadas a um show ou independentes (válidas para o bar).
- Favoritos de estabelecimentos para usuários logados.

### Fora do Escopo (Guardrails)
- **Sem pagamentos no app:** proibido implementar checkout, gateway de pagamento, Pix, Stripe, venda de ingressos, carteira digital ou QR codes. Os valores de entrada/cover são **exclusivamente informativos** (pagos no local).
- **Sem GPS obrigatório ou API de mapas:** a seleção de cidade é manual e persistida no `localStorage`.
- **Sem chat, rede social ou avaliação por estrelas** nesta versão.

---

## 2. Arquitetura e Convenções

- **Monorepo:** `C:\projetos\go-party`
  - `api/`: Fastify + TypeScript + Zod + Prisma 6 + PostgreSQL 16 (Docker Compose)
  - `web/`: React (Vite) + Tailwind CSS + TypeScript (PWA)
- **Banco de dados:** nomes de tabelas em minúsculo via `@@map` (`users`, `places`, `shows`, `promotions`, `favorites`).
- **Configuração Prisma:** usar `prisma/schema.prisma` + `.env` padrão (não recriar `prisma.config.ts`).
- **UI:** tema claro, cards brancos sobre `slate-50`, bordas sutis, `rounded-2xl`, idioma `pt-BR`.
  - Esmeralda (`#10b981`): `Acontecendo agora` / `Aberto`
  - Azul céu (`#0ea5e9`): `Em breve` / `Hoje`
  - Âmbar (`#f59e0b`): promoções

---

## 3. Modelo de Dados (Referência)

| Tabela | Descrição | Campos-chave |
|---|---|---|
| `users` | Usuários comuns e donos | `id`, `name`, `email` (unique), `passwordHash`, `role` (`USER` \| `OWNER`) |
| `places` | Estabelecimentos | `id`, `name`, `city`, `address`, `openingHours`, `openingDays[]`, `cnpj` (unique?), `verificationStatus` (`PENDING` \| `VERIFIED` \| `REJECTED`), `verificationCode`, `verifiedAt`, `ownerId` |
| `shows` | Eventos / Programação | `id`, `title`, `startTime`, `endTime`, `genres[]`, `admissionType` (`FREE` \| `ENTRY` \| `COVER`), `admissionPrice?`, `placeId` |
| `promotions` | Promoções (com ou sem show) | `id`, `title`, `description?`, `validUntil?`, `placeId`, `showId?` |
| `favorites` | Favoritos do usuário | `id`, `userId`, `placeId` (unique composto) |

---

## 4. Contrato da API

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| `GET` | `/health` | Público | Health check da API e do banco |
| `POST` | `/auth/register` | Público | Cadastro de `USER` ou `OWNER` |
| `POST` | `/auth/login` | Público | Autenticação e emissão de JWT |
| `GET` | `/auth/me` | Autenticado | Dados do usuário logado (sem `passwordHash`) |
| `GET` | `/cities` | Público | Lista cidades com bares `VERIFIED` |
| `GET` | `/discover` | Público | Feed por cidade (`?city=&genre=&search=`) |
| `GET` | `/places/:id` | Público | Detalhes do bar + agenda + promoções ativas |
| `POST` | `/places` | `OWNER` | Cadastra bar (`PENDING` + `verificationCode`) |
| `GET` | `/owner/places` | `OWNER` | Lista bares do próprio dono |
| `PUT` | `/places/:id` | `OWNER` (dono) | Atualiza dados do bar |
| `DELETE` | `/places/:id` | `OWNER` (dono) | Remove o bar |
| `POST` | `/shows` | `OWNER` (dono) | Cria 1 evento |
| `POST` | `/shows/batch` | `OWNER` (dono) | Cadastra agenda inteira do mês (`createMany`) |
| `PUT` | `/shows/:id` | `OWNER` (dono) | Edita evento |
| `DELETE` | `/shows/:id` | `OWNER` (dono) | Remove evento |
| `POST` | `/promotions` | `OWNER` (dono) | Cria promoção (vinculada a show ou avulsa) |
| `DELETE` | `/promotions/:id` | `OWNER` (dono) | Remove promoção |
| `GET` | `/favorites` | Autenticado | Lista bares favoritados pelo usuário |
| `POST` | `/favorites/:placeId` | Autenticado | Favorita um bar |
| `DELETE` | `/favorites/:placeId` | Autenticado | Remove favorito |

---

## 5. Especificação Detalhada por Feature & Critérios de Aceite

### F1. Autenticação e Autorização (`auth`)
- **Regras:** senhas com `bcryptjs`; JWT via `@fastify/jwt` com payload `{ userId, role }`; nunca retornar `passwordHash`.
- **Critérios de aceite:**
  - [ ] `POST /auth/register`: valida `name`, `email`, `password` (mín. 6 caracteres) e `role` (`USER` | `OWNER`) com Zod.
  - [ ] E-mail duplicado retorna `409 Conflict`.
  - [ ] `POST /auth/login`: credenciais inválidas retornam `401 Unauthorized` com mensagem genérica.
  - [ ] Middleware `authenticate`: retorna `401` se o header `Authorization: Bearer <token>` estiver ausente ou inválido.
  - [ ] Middleware `requireOwner`: retorna `403 Forbidden` se `request.user.role !== 'OWNER'`.
  - [ ] **Anti-IDOR:** nenhuma rota aceita `ownerId` ou `userId` do `body`. Sempre usar `request.user.id` e checar `place.ownerId === request.user.id` no banco antes de mutações (`403 Forbidden` caso não pertença ao usuário).

### F2. Descoberta por Cidade (`cities` & `discover`)
- **Regras:** somente estabelecimentos com `verificationStatus: 'VERIFIED'` aparecem em rotas públicas.
- **Critérios de aceite:**
  - [ ] `GET /cities` retorna array de strings únicas (`distinct: ['city']`) ordenadas alfabeticamente, apenas de bares `VERIFIED`.
  - [ ] `GET /discover?city=...` filtra `city` de forma *case-insensitive*.
  - [ ] Suporta filtros opcionais `?genre=` e `?search=` (nome do bar ou título do show).
  - [ ] Retorna 3 cenários no feed:
    1. Bares abertos com show em andamento (`LIVE`) + promoções ativas.
    2. Bares abertos só com promoção ativa (sem show).
    3. Bares abertos sem show e sem promoção.
  - [ ] No front-end, a cidade selecionada é salva em `localStorage` (`go_party_city`) e exibida no topo da tela **Descobrir**.

### F3. Estabelecimentos e Verificação (`places`)
- **Regras:** previne cadastro mal-intencionado de bares de terceiros.
- **Critérios de aceite:**
  - [ ] `POST /places`: força `verificationStatus: 'PENDING'` e `ownerId: request.user.id`.
  - [ ] Gera `verificationCode` no formato `GP-XXXX` (4 dígitos/caracteres aleatórios).
  - [ ] Se `cnpj` for informado e já existir no banco, retorna `409 Conflict`.
  - [ ] `GET /owner/places` retorna os bares do dono logado incluindo `verificationStatus` e `verificationCode`.
  - [ ] `GET /places/:id` retorna `404` se o bar não existir ou não for `VERIFIED` (exceto se o requisitante for o próprio dono autenticado).

### F4. Programação e Agenda do Mês (`shows`)
- **Regras:** cobrança é mutuamente exclusiva e **apenas informativa**.
- **Critérios de aceite:**
  - [ ] Validação Zod para `admissionType`:
    - `FREE` → `admissionPrice` deve ser `null` ou omitido.
    - `ENTRY` ou `COVER` → `admissionPrice` obrigatório e `> 0`.
  - [ ] Validação de horário: `endTime > startTime`.
  - [ ] `POST /shows/batch`: recebe `{ placeId, shows: [...] }`, valida ownership do `placeId` uma única vez e insere todos os registros via `prisma.show.createMany()`.
  - [ ] Status dinâmico calculado no servidor:
    - `LIVE`: `startTime <= now <= endTime`
    - `TODAY`: mesmo dia de `now` e `startTime > now`
    - `UPCOMING`: data futura após hoje
    - `ENDED`: `now > endTime`

### F5. Promoções Independentes (`promotions`)
- **Regras:** uma promoção pode existir sem nenhum show cadastrado no dia.
- **Critérios de aceite:**
  - [ ] `POST /promotions`: aceita `showId` opcional (`null` = válida para o estabelecimento inteiro).
  - [ ] Se `showId` for fornecido, validar que o show existe e pertence ao mesmo `placeId`.
  - [ ] Validar ownership do `placeId` (`403` se não for o dono).
  - [ ] Em rotas públicas, retornar apenas promoções sem `validUntil` ou com `validUntil >= now`.

### F6. Favoritos (`favorites`)
- **Regras:** exclusivo para usuários autenticados (`USER` ou `OWNER`).
- **Critérios de aceite:**
  - [ ] `POST /favorites/:placeId`: cria favorito para `request.user.id`. Se já existir, retorna `200`/`201` de forma idempotente ou `409 Conflict`.
  - [ ] `DELETE /favorites/:placeId`: remove apenas o favorito do `request.user.id`.
  - [ ] `GET /favorites`: retorna apenas bares `VERIFIED` favoritados pelo usuário.

---

## 6. Padrões de Erros da API

Todas as respostas de erro devem seguir um formato consistente:

```json
{
  "error": "Mensagem clara em pt-BR",
  "details": {}
}