# FLYONE — Futebol 7

Site e painel de gestão da equipa FLYONE (Futebol 7): notícias, jogos e resultados, plantel, galeria, pedidos de jogo, confirmação de presenças, perfis multiuso e geração de publicações para redes sociais.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- Supabase (Auth, Postgres, Storage) + `@supabase/ssr`
- Validação com Zod e Server Actions

## Desenvolvimento local

Pré-requisitos: Node.js 20+, pnpm, Docker e Supabase CLI.

```bash
pnpm install
supabase start
supabase db reset        # aplica migrations + supabase/seed.sql (dados demo locais)
node scripts/seed-local.mjs
pnpm dev
```

O `.env.local` local aponta para `http://127.0.0.1:54321` (valores impressos por `supabase status`). Define também `NEXT_PUBLIC_SITE_URL=http://localhost:3000`.

### Conta de teste local

- Email: `admin@flyone.local`
- Palavra-passe: `Flyone2026!`
- Perfis na mesma conta: Administrador, Treinador/Manager e Jogador (#10 Eduardo Soares)

## Variáveis de ambiente

Ver `.env.example`.

| Variável | Onde é usada |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Cliente e servidor Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Cliente e servidor Supabase |
| `SUPABASE_SECRET_KEY` | Apenas no servidor (nunca expor no browser) |
| `NEXT_PUBLIC_SITE_URL` | Links públicos, sitemap, calendário e cartões sociais |
| `WHATSAPP_ACCESS_TOKEN` | Opcional — envio de notificações WhatsApp Cloud API |
| `WHATSAPP_PHONE_NUMBER_ID` | Opcional — envio de notificações WhatsApp Cloud API |

Sem credenciais WhatsApp, os pedidos ficam registados e o erro fica visível no painel para reenvio.

## Base de dados

As migrations ficam em `supabase/migrations/`:

- `20261130000000_init.sql` — esquema base
- `20261130000001_clear_contact_email.sql` — limpeza de contacto
- `20261224000000_expand_platform.sql` — notícias, galeria, pedidos, presenças, perfis, RLS e Storage

`supabase/seed.sql` contém apenas dados de demonstração para desenvolvimento local e não é aplicado em produção.

## Publicação social

No painel, em **Notícias**, cada notícia tem o botão **Publicação social**. A página permite gerar e descarregar um cartão PNG em quatro formatos (Quadrado 1080×1080, Retrato 1080×1350, Story 1080×1920 e Paisagem 1200×630), copiar a legenda sugerida e o link, e abrir partilhas para WhatsApp, Facebook e X.

## Produção

- Projeto Vercel: `flyonefc` (`https://flyonefc.vercel.app`), preset Next.js
- Projeto Supabase: `kdpggwpheqecmwwiswyb`
- Variáveis de ambiente configuradas na Vercel para Production, Preview e Development
- Migrations aplicadas no Supabase remoto

Para publicar uma alteração: fazer commit/push para `main` (a integração Git da Vercel faz o deploy de produção) ou correr `vercel --prod` após validação local (`pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`).
