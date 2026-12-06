-- =====================================================================
-- VINETKA. — SUPABASE XAVFSIZ BAZA VA STORAGE SOZLAMALARI (RLS BILAN)
-- Faqatgina netflixfor3men@gmail.com tahrirlay oladi, boshqalar faqat ko'radi.
-- Ushbu kodni Supabase Dashboard -> SQL Editor ga tashlab "Run" bosing.
-- =====================================================================

-- 1. Sayt ma'lumotlari (Albomlar, Galereyalar, Hamkorlar, Sozlamalar) jadvali
create table if not exists public.site_content (
  id text primary key default 'main',
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- 2. Row Level Security (RLS) yoqish va rollarga ruxsat berish
alter table public.site_content enable row level security;
grant select on table public.site_content to anon, authenticated;
grant insert, update, delete on table public.site_content to authenticated;

-- 3. Barcha tashrif buyuruvchilarga faqat O'QISH (SELECT) ruxsati
drop policy if exists "Public can read site_content" on public.site_content;
create policy "Public can read site_content"
  on public.site_content
  for select
  to anon, authenticated
  using (true);

-- 4. FAQAT netflixfor3men@gmail.com ga YOZISH / TAHRIRLASH / O'CHIRISH ruxsati
drop policy if exists "Only admin can modify site_content" on public.site_content;
create policy "Only admin can modify site_content"
  on public.site_content
  for all
  to authenticated
  using (lower(auth.jwt() ->> 'email') = 'netflixfor3men@gmail.com')
  with check (lower(auth.jwt() ->> 'email') = 'netflixfor3men@gmail.com');

-- 5. Rasmlar uchun Storage Bucket ("vinetka-media") yaratish
insert into storage.buckets (id, name, public)
values ('vinetka-media', 'vinetka-media', true)
on conflict (id) do update set public = true;

-- 6. Storage RLS: Hamma rasmlarni ko'ra oladi
drop policy if exists "Public can view vinetka-media" on storage.objects;
create policy "Public can view vinetka-media"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'vinetka-media');

-- 7. Storage RLS: Faqat netflixfor3men@gmail.com rasm yuklay oladi va o'chira oladi
drop policy if exists "Only admin can upload vinetka-media" on storage.objects;
create policy "Only admin can upload vinetka-media"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'vinetka-media'
    and lower(auth.jwt() ->> 'email') = 'netflixfor3men@gmail.com'
  );

drop policy if exists "Only admin can update vinetka-media" on storage.objects;
create policy "Only admin can update vinetka-media"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'vinetka-media'
    and lower(auth.jwt() ->> 'email') = 'netflixfor3men@gmail.com'
  );

drop policy if exists "Only admin can delete vinetka-media" on storage.objects;
create policy "Only admin can delete vinetka-media"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'vinetka-media'
    and lower(auth.jwt() ->> 'email') = 'netflixfor3men@gmail.com'
  );
