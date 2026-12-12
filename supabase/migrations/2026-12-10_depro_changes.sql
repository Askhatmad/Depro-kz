-- DEPRO HOME: доработки декабря 2026
-- Выполнить один раз в Supabase → SQL Editor. Скрипт можно запускать повторно.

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
