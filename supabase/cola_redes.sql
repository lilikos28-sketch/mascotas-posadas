-- Cola de publicaciones para redes (Mascotas Perdidas Misiones)
-- Se pega UNA vez en Supabase > SQL Editor > Run. Es gratis.
create table if not exists public.cola_redes (
  id uuid primary key default gen_random_uuid(),
  post_id text not null unique,
  estado text not null default 'pendiente',   -- pendiente | publicada | descartada | error
  afiche_url text,
  texto_fb text,
  texto_ig text,
  fb_post_id text,
  ig_media_id text,
  detalle text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.cola_redes enable row level security;

-- Cualquiera que publique una mascota puede anotar SOLO una fila "pendiente" (sirve para avisarle a Lili).
drop policy if exists cola_insert_pendiente on public.cola_redes;
create policy cola_insert_pendiente on public.cola_redes for insert
  with check (estado = 'pendiente' and afiche_url is null and fb_post_id is null and ig_media_id is null);

-- Solo Lili (admin) puede ver y cambiar la cola.
drop policy if exists cola_admin_all on public.cola_redes;
create policy cola_admin_all on public.cola_redes for all
  using ((auth.jwt() ->> 'email') = 'lili.kos28@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'lili.kos28@gmail.com');
