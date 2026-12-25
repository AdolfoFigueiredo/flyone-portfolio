-- Seed de dados de demonstração gerido por scripts/seed local.

-- ============================================================
-- Demo editorial content for a fresh local database
-- ============================================================

insert into public.matches (slug, opponent, venue, starts_at, home, status, kind, competition, season, round, summary)
values
  ('flyone-vs-estrela-fc', 'Estrela FC', 'Campo do Kilamba', now() + interval '3 days', true, 'scheduled', 'friendly', '', '', '', 'Duelo de preparação antes do arranque da liga.'),
  ('flyone-vs-atletico-sul', 'Atlético Sul', 'Arena Multidesportiva', now() - interval '7 days', false, 'finished', 'championship', 'Liga de Futebol 7 de Luanda', '2026/27', 'Jornada 4', 'Vitória construída na segunda parte.')
on conflict (slug) do nothing;

update public.matches set home_score = 4, away_score = 2
where slug = 'flyone-vs-atletico-sul' and home_score is null;

insert into public.posts (slug, title, excerpt, body, cover_path, category, status, published_at, featured)
values
  ('arranque-da-epoca-2026-27', 'Arranque da época 2026/27', 'A FLYONE regressa aos relvados com um plantel renovado e ambição redobrada.', 'A nova época começa com caras novas, renovação de confiança e o mesmo ADN: velocidade, união e ambição.

O primeiro grande teste está marcado para a próxima jornada. A equipa técnica fechou a preparação com uma série de jogos-treino e garante que o grupo chega pronto para competir em todas as frentes.', '/Eduardo-shirt.jpeg', 'Clube', 'published', now() - interval '1 day', true),
  ('novo-equipamento-oficial', 'Novo equipamento oficial', 'Azul profundo e detalhes em ciano. O novo manto da FLYONE já está em campo.', 'O novo equipamento foi desenhado para acompanhar a identidade da equipa dentro e fora do campo.

Os primeiros exemplares serão usados na próxima partida oficial.', '/logo.png', 'Clube', 'published', now() - interval '4 days', false),
  ('cronica-flyone-atletico-sul', 'FLYONE vence Atlético Sul por 4-2', 'Uma segunda parte de grande nível garantiu os três pontos à equipa.', 'A FLYONE entrou pressionante e abriu o marcador cedo. O Atlético Sul respondeu e chegou ao intervalo em vantagem, mas a equipa soube reagir.

Na segunda parte, a intensidade e a circulação rápida de bola fizeram a diferença, com três golos em vinte minutos.', '/Eduardo-shirt.jpeg', 'Jogos', 'published', now() - interval '6 days', false)
on conflict (slug) do nothing;

insert into public.albums (slug, title, description, event_date, cover_path, published)
values
  ('melhores-momentos-treino', 'Melhores momentos do treino', 'Trabalho, concentração e boa disposição antes do próximo jogo.', current_date - 2, '/Eduardo-shirt.jpeg', true)
on conflict (slug) do nothing;
