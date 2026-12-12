-- DEPRO HOME: Supabase PostgreSQL Schema, RLS Policies, and Storage Setup
-- Run this script in Supabase SQL Editor.

-- 1. Helper trigger to keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Categories table
create table if not exists public.categories (
  id text primary key,
  name text not null,
  name_kz text not null,
  short_name text not null,
  short_name_kz text not null,
  description text not null default '',
  description_kz text not null default '',
  image text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Products table
create table if not exists public.products (
  id text primary key,
  name text not null,
  slug text not null unique,
  category text not null,
  segment text,
  sofa_type text,
  bed_style text,
  bed_size_types text[],
  description text not null default '',
  price integer not null default 0,
  old_price integer,
  sizes jsonb,
  specs jsonb not null default '[]'::jsonb,
  images text[] not null default '{}',
  in_stock boolean not null default true,
  is_bestseller boolean not null default false,
  promo_tag text check (promo_tag is null or promo_tag in ('promo', 'sale')),
  kaspi_link text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_created_at_idx on public.products (created_at desc);

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

-- 4. Blog posts table
create table if not exists public.blog_posts (
  id text primary key,
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  blocks jsonb,
  meta_title text not null default '',
  meta_description text not null default '',
  image text not null default '',
  published_at text not null,
  read_time text not null default '4 мин',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists blog_posts_published_at_idx on public.blog_posts (published_at desc);

drop trigger if exists blog_posts_set_updated_at on public.blog_posts;
create trigger blog_posts_set_updated_at
before update on public.blog_posts
for each row execute function public.set_updated_at();

-- 5. Hero slides table
create table if not exists public.hero_slides (
  id text primary key,
  image text not null default '',
  title text not null,
  subtitle text not null default '',
  button_text text not null default '',
  link text not null default '/catalog',
  sort_order integer not null default 1,
  created_at timestamptz not null default now()
);

-- 6. Reviews table
create table if not exists public.reviews (
  id text primary key,
  author text not null,
  city text not null,
  rating integer not null check (rating between 1 and 5),
  text text not null,
  review_date text not null,
  created_at timestamptz not null default now()
);

-- 7. Gallery items table
create table if not exists public.gallery_items (
  id text primary key,
  title text not null,
  category text not null,
  image text not null default '',
  images text[] not null default '{}',
  description text,
  created_at timestamptz not null default now()
);

-- 8. About & contacts singleton table
create table if not exists public.about_content (
  id text primary key default 'main',
  hero_title text not null default '',
  hero_subtitle text not null default '',
  story text not null default '',
  warranty_text text not null default '',
  production_text text not null default '',
  address text not null default '',
  phone text not null default '',
  whatsapp text not null default '',
  instagram text not null default '',
  work_hours text not null default '',
  sections jsonb,
  materials jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists about_content_set_updated_at on public.about_content;
create trigger about_content_set_updated_at
before update on public.about_content
for each row execute function public.set_updated_at();

-- 9. Orders / requests table
create table if not exists public.orders (
  id text primary key,
  product_id text not null,
  product_name text not null,
  size_label text,
  price integer not null default 0,
  customer_name text not null,
  phone text not null,
  comment text not null default '',
  status text not null default 'new' check (status in ('new', 'in_progress', 'completed', 'price_rejected', 'declined')),
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);

-- 10. Enable Row Level Security (RLS)
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.blog_posts enable row level security;
alter table public.hero_slides enable row level security;
alter table public.reviews enable row level security;
alter table public.gallery_items enable row level security;
alter table public.about_content enable row level security;
alter table public.orders enable row level security;

-- Public read policies for storefront content
drop policy if exists "Public read categories" on public.categories;
create policy "Public read categories" on public.categories
  for select to anon, authenticated using (true);

drop policy if exists "Authenticated manage categories" on public.categories;
create policy "Authenticated manage categories" on public.categories
  for all to authenticated using (true) with check (true);

drop policy if exists "Public read products" on public.products;
create policy "Public read products" on public.products
  for select to anon, authenticated using (true);

drop policy if exists "Authenticated manage products" on public.products;
create policy "Authenticated manage products" on public.products
  for all to authenticated using (true) with check (true);

drop policy if exists "Public read blog_posts" on public.blog_posts;
create policy "Public read blog_posts" on public.blog_posts
  for select to anon, authenticated using (true);

drop policy if exists "Authenticated manage blog_posts" on public.blog_posts;
create policy "Authenticated manage blog_posts" on public.blog_posts
  for all to authenticated using (true) with check (true);

drop policy if exists "Public read hero_slides" on public.hero_slides;
create policy "Public read hero_slides" on public.hero_slides
  for select to anon, authenticated using (true);

drop policy if exists "Authenticated manage hero_slides" on public.hero_slides;
create policy "Authenticated manage hero_slides" on public.hero_slides
  for all to authenticated using (true) with check (true);

drop policy if exists "Public read reviews" on public.reviews;
create policy "Public read reviews" on public.reviews
  for select to anon, authenticated using (true);

drop policy if exists "Authenticated manage reviews" on public.reviews;
create policy "Authenticated manage reviews" on public.reviews
  for all to authenticated using (true) with check (true);

drop policy if exists "Public read gallery_items" on public.gallery_items;
create policy "Public read gallery_items" on public.gallery_items
  for select to anon, authenticated using (true);

drop policy if exists "Authenticated manage gallery_items" on public.gallery_items;
create policy "Authenticated manage gallery_items" on public.gallery_items
  for all to authenticated using (true) with check (true);

drop policy if exists "Public read about_content" on public.about_content;
create policy "Public read about_content" on public.about_content
  for select to anon, authenticated using (true);

drop policy if exists "Authenticated manage about_content" on public.about_content;
create policy "Authenticated manage about_content" on public.about_content
  for all to authenticated using (true) with check (true);

-- Orders RLS: anyone can submit a 'new' order; only authenticated admin can read/update/delete
drop policy if exists "Public insert new orders" on public.orders;
create policy "Public insert new orders" on public.orders
  for insert to anon, authenticated with check (status = 'new');

drop policy if exists "Authenticated read orders" on public.orders;
create policy "Authenticated read orders" on public.orders
  for select to authenticated using (true);

drop policy if exists "Authenticated update orders" on public.orders;
create policy "Authenticated update orders" on public.orders
  for update to authenticated using (true) with check (true);

drop policy if exists "Authenticated delete orders" on public.orders;
create policy "Authenticated delete orders" on public.orders
  for delete to authenticated using (true);

-- 11. Seed initial 6 catalog categories
insert into public.categories (id, name, name_kz, short_name, short_name_kz, description, description_kz, image, sort_order)
values
  ('mattresses', 'Ортопедические матрасы', 'Ортопедиялық матрастар', 'Матрасы', 'Матрастар', 'Пружинные и беспружинные модели собственного производства DEPRO в Алматы — от базовых до премиального уровня EuroTop.', 'Алматыдағы DEPRO өндірісінің серіппелі және серіппесіз үлгілері — базалықтан премиум EuroTop деңгейіне дейін.', '/categories/mattresses.jpg', 1),
  ('beds', 'Кровати', 'Кереуеттер', 'Кровати', 'Кереуеттер', 'Каркасы из натурального бруса и берёзовой фанеры, полная круговая обшивка и ткани бизнес- и премиум-класса.', 'Табиғи брус пен қайың фанерінен жасалған қаңқа, толық айналмалы қаптама және бизнес пен премиум санаттағы маталар.', '/categories/beds.png', 2),
  ('sofas', 'Диваны', 'Дивандар', 'Диваны', 'Дивандар', 'Модульные, прямые и угловые диваны в спокойной палитре с ортопедической посадкой для гостиной и отельных пространств.', 'Қонақ бөлме мен қонақүй кеңістіктеріне арналған ортопедиялық отырысы бар модульді, тік және бұрышты дивандар.', 'https://picsum.photos/seed/depro-sofa-1/800/800', 3),
  ('armchairs', 'Кресла', 'Креслолар', 'Кресла', 'Креслолар', 'Акцентные кресла для чтения и зоны отдыха в букле, велюре и текстурной рогожке.', 'Букле, велюр және текстуралы рогожкамен қапталған демалыс аймағына арналған акценттік креслолар.', 'https://picsum.photos/seed/depro-chair-1/800/800', 4),
  ('tables', 'Столы и стулья', 'Үстелдер мен орындықтар', 'Столы и стулья', 'Үстелдер', 'Обеденные группы, журнальные и прикроватные столики из натурального шпона, массива и матового металла.', 'Табиғи шпон, массив және күңгірт металдан жасалған асхана топтары, журнал және кереует жанындағы үстелшелер.', 'https://picsum.photos/seed/depro-table-1/800/800', 5),
  ('textiles', 'Домашний текстиль', 'Үй тоқымасы', 'Текстиль', 'Тоқыма', 'Защитные наматрасники, ортопедические подушки, сатиновое постельное бельё и пледы.', 'Қорғаныш тысқаптар, ортопедиялық жастықтар, сатин төсек-орын жабдықтары және пледтер.', 'https://picsum.photos/seed/depro-textile-1/800/800', 6)
on conflict (id) do nothing;

-- 12. Storage bucket 'media' for WebP images + RLS policies
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read media" on storage.objects;
create policy "Public read media" on storage.objects
  for select to public using (bucket_id = 'media');

drop policy if exists "Authenticated upload media" on storage.objects;
create policy "Authenticated upload media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media');

drop policy if exists "Authenticated update media" on storage.objects;
create policy "Authenticated update media" on storage.objects
  for update to authenticated using (bucket_id = 'media') with check (bucket_id = 'media');

drop policy if exists "Authenticated delete media" on storage.objects;
create policy "Authenticated delete media" on storage.objects
  for delete to authenticated using (bucket_id = 'media');

-- 13. Доработки декабря 2026 (дублирует supabase/migrations/2026-12-10_depro_changes.sql)

-- 1. Заявки: тип заявки, город доставки, состав корзины по позициям
alter table public.orders
  add column if not exists kind text not null default 'order',
  add column if not exists city text not null default '',
  add column if not exists items jsonb;

alter table public.orders drop constraint if exists orders_kind_check;
alter table public.orders
  add constraint orders_kind_check check (kind in ('order', 'custom'));

-- 2. «О компании»: список шоурумов и заголовки блока «Анатомия комфорта»
alter table public.about_content
  add column if not exists showrooms jsonb,
  add column if not exists materials_block jsonb;

-- 3. Перенос текущего адреса в первый шоурум (только если список ещё пуст)
update public.about_content
set showrooms = jsonb_build_array(
  jsonb_build_object(
    'id', 'showroom-almaty',
    'city', 'Алматы',
    'title', 'Шоурум DEPRO HOME',
    'address', address,
    'workHours', work_hours,
    'phone', '',
    'mapUrl', ''
  )
)
where (showrooms is null or jsonb_array_length(showrooms) = 0)
  and coalesce(address, '') <> '';

-- 4. Квиз «Мебель на заказ»: вопросы и варианты ответов редактируются в админке
alter table public.about_content
  add column if not exists custom_quiz jsonb;

-- 5. Казахские переводы контента из админки (товары, статьи, слайды, галерея, «О компании»)
alter table public.products add column if not exists translations jsonb;
alter table public.blog_posts add column if not exists translations jsonb;
alter table public.hero_slides add column if not exists translations jsonb;
alter table public.gallery_items add column if not exists translations jsonb;
alter table public.about_content add column if not exists translations jsonb;

-- 6. Редактируемые блоки: «Почему DEPRO HOME» на главной и страница «Мебель на заказ»
alter table public.about_content add column if not exists advantages jsonb;
alter table public.about_content add column if not exists custom_page jsonb;

-- 7. Типы товаров (подкатегории) редактируются в админке
alter table public.categories add column if not exists type_groups jsonb;
alter table public.products add column if not exists attributes jsonb;

-- 8. Новые статусы заявок: «Отказ: не устроила цена», «Закрыта: отказ клиента»
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('new', 'in_progress', 'completed', 'price_rejected', 'declined'));

-- 9. Тег на карточке товара: «Акция» (promo) или «Распродажа» (sale)
alter table public.products add column if not exists promo_tag text;
alter table public.products drop constraint if exists products_promo_tag_check;
alter table public.products add constraint products_promo_tag_check
  check (promo_tag is null or promo_tag in ('promo', 'sale'));
