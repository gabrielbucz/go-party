# Go Party

Aplicação web/mobile-first (**PWA**) que conecta pessoas interessadas em encontrar lugares para sair com proprietários de bares, pubs, casas noturnas e estabelecimentos de entretenimento.

> **Princípio central:** *Descoberta primeiro, simplicidade sempre, pesquisa quando necessário.*

---

## Funcionalidades do MVP (v1.0)

- **Descobrir:** visualização rápida de **Acontecendo agora** (lugares abertos e eventos em andamento), **Em breve** e **Hoje**.
- **Estabelecimentos:** cadastro de nome, endereço, categoria, contato e horário habitual de funcionamento (independente dos eventos).
- **Eventos e Programação:** data, início e término próprios, descrição, imagem opcional e estilos musicais (Rock, Pagode, Sertanejo, Eletrônica, Funk, Samba, MPB, Pop, Reggae, Hip-hop, Música ao vivo).
- **Entrada e Cover Artístico:** três modalidades mutuamente exclusivas — **Gratuito (`FREE`)**, **Entrada (`ENTRY`)** ou **Cover artístico (`COVER`)**.
- **Promoções:** ofertas comerciais informativas (ex.: balde de cerveja, happy hour) vinculadas ao estabelecimento ou a um evento específico.
- **Busca e Filtros opcionais:** pesquisa por estabelecimento, evento ou estilo musical.
- **Favoritos:** opção para salvar lugares e eventos de interesse.

---

## Stack Tecnológica

- **Front-end:** React, TypeScript, Vite, Tailwind CSS, PWA (`vite-plugin-pwa`)
- **Back-end:** Node.js, Fastify, TypeScript, Zod, Prisma ORM (v6)
- **Banco de Dados:** PostgreSQL 16
- **Testes:** Vitest
- **Infraestrutura:** Docker & Docker Compose

---

## Arquitetura

```mermaid
flowchart LR
    Org[Proprietários] --> Web[React PWA / Mobile-First<br/>Vite + TypeScript + Tailwind]
    User[Visitantes] --> Web
    Web -->|HTTP / JSON| API[Fastify API<br/>Node.js + TypeScript + Zod]

    subgraph Docker [Docker / Docker Compose]
        API --> Places[Estabelecimentos<br/>Horários e Contato]
        API --> Shows[Eventos & Promoções<br/>Status, Estilos e Preço]
        Places --> DB[(PostgreSQL 16<br/>Prisma ORM)]
        Shows --> DB
    end
```

## Arquitetura do Sistema

![Arquitetura do Go Party](./docs/system-architecture.jpeg)