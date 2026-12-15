-- MANTO DA BOLA — configuração do banco (Supabase). Cole tudo no "SQL Editor" e clique em RUN.

create table if not exists public.products (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

create policy "Leitura publica" on public.products for select using (true);
create policy "Admin insere"    on public.products for insert to authenticated with check (true);
create policy "Admin atualiza"  on public.products for update to authenticated using (true) with check (true);
create policy "Admin exclui"    on public.products for delete to authenticated using (true);

-- Pasta pública de fotos
insert into storage.buckets (id, name, public) values ('produtos', 'produtos', true)
on conflict (id) do nothing;

create policy "Fotos publicas"      on storage.objects for select using (bucket_id = 'produtos');
create policy "Admin envia fotos"   on storage.objects for insert to authenticated with check (bucket_id = 'produtos');
create policy "Admin altera fotos"  on storage.objects for update to authenticated using (bucket_id = 'produtos');
create policy "Admin exclui fotos"  on storage.objects for delete to authenticated using (bucket_id = 'produtos');
