# План миграции `depro-kz` с `localStorage` на Supabase и Telegram

## Описание цели

Перевести интернет-магазин и админ-панель DEPRO HOME (`Next.js 16.5.0` App Router + React 19 + TypeScript) с локального браузерного хранилища (`localStorage` / `sessionStorage`) на полноценный бэкенд на базе **Supabase** (PostgreSQL + RLS, Auth, Storage) и серверную отправку уведомлений о заявках в **Telegram Bot API** с сохранением текущего визуального дизайна, анимаций, структуры страниц и двуязычности (`RU` / `KZ`).

---

## User Review Required

> [!WARNING]
> **Создание администратора в Supabase Auth:**
> Публичная регистрация на `/admin` открываться не будет. После применения `supabase/schema.sql` потребуется один раз создать учётную запись администратора (email + пароль) в панели **Supabase Dashboard → Authentication → Users → Add user**.

---

## Подтверждённые решения

1. **Перенос всех общих сущностей в Supabase:** В базу Supabase переносятся все 7 общих коллекций админки и витрины (`products`, `blog_posts`, `orders`, `hero_slides`, `reviews`, `gallery_items`, `about_content`), а также таблица `categories` (6 категорий каталога с двуязычными полями и fallback на `CATEGORIES` в `src/lib/utils.ts`). Персональные настройки посетителя (**корзина**, **избранное**, **язык `RU`/`KZ`**) остаются в `localStorage`.
2. **Инициализация стартовых данных:** В `supabase/schema.sql` создаются все таблицы, триггеры, RLS-политики, бакет `media` и начальное наполнение 6 категорий (`ON CONFLICT (id) DO NOTHING`). В защищённой админ-панели (`/admin`) добавляется кнопка **«Загрузить стартовый каталог в Supabase»** (вместо прежней `Сбросить демо-данные`), которая под авторизованным пользователем выполняет upsert стартовых данных из `src/lib/seed.ts` (56 товаров, 4 статьи, 3 слайда, 6 отзывов, 8 работ галереи, данные «О компании» и категории).
3. **Поддержка ключей Supabase в `.env`:** Клиент и серверный хелпер используют `process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, чтобы без переделок работать с уже заданным в `.env` ключом `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` и со стандартным `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

---

## Proposed Changes

### 1. Зависимости, конфигурация и переменные окружения

#### [MODIFY] [package.json](file:///C:/Users/Асхат/Projects/depro-kz/package.json)
- Установить `@supabase/supabase-js` через `npm install @supabase/supabase-js`.

#### [NEW] [.env.example](file:///C:/Users/Асхат/Projects/depro-kz/.env.example)
- Добавить шаблон всех необходимых переменных окружения:
  ```env
  NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
  NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-or-publishable-key
  # Опционально, если в проекте используется имя Publishable Key:
  # NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...

  TELEGRAM_BOT_TOKEN=123456:ABC-DEF...
  TELEGRAM_CHAT_ID=-1001234567890
  ```

#### [MODIFY] [next.config.ts](file:///C:/Users/Асхат/Projects/depro-kz/next.config.ts)
- Добавить `images.remotePatterns` для домена Supabase (`**.supabase.co` и/или hostname из `NEXT_PUBLIC_SUPABASE_URL`), сохранив совместимость с текущей конфигурацией.

---

### 2. SQL-схема и политики безопасности (RLS + Storage)

#### [NEW] [schema.sql](file:///C:/Users/Асхат/Projects/depro-kz/supabase/schema.sql)

```mermaid
flowchart LR
  Public["Посетитель сайта (anon)"] -->|SELECT| Content["products, blog_posts, hero_slides, reviews, gallery_items, about_content, categories"]
  Public -->|INSERT status='new'| Orders["orders"]
  Public -->|POST /api/orders| Api["API Route /api/orders"]
  Api -->|INSERT| Orders
  Api -->|sendMessage HTML| TG["Telegram Bot API"]
  Admin["Админ (authenticated)"] -->|Auth email+pass| Auth["Supabase Auth"]
  Admin -->|SELECT / INSERT / UPDATE / DELETE| Content
  Admin -->|SELECT / UPDATE / DELETE| Orders
  Admin -->|Upload WebP| Bucket["Storage bucket: media (public)"]
```

- Создать таблицы с `created_at timestamptz not null default now()` и `updated_at timestamptz not null default now()` (с триггером обновления `updated_at`):
  1. `categories`: `id text primary key`, `name text`, `name_kz text`, `short_name text`, `short_name_kz text`, `description text`, `description_kz text`, `image text`, `sort_order integer`, `created_at`.
  2. `products`: `id text primary key`, `name text not null`, `slug text not null unique`, `category text not null`, `segment text`, `sofa_type text`, `bed_style text`, `bed_size_types text[]`, `description text not null default ''`, `price integer not null default 0`, `old_price integer`, `sizes jsonb`, `specs jsonb not null default '[]'::jsonb`, `images text[] not null default '{}'`, `in_stock boolean not null default true`, `is_bestseller boolean not null default false`, `kaspi_link text`, `is_demo boolean not null default false`, `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()`.
  3. `blog_posts`: `id text primary key`, `slug text not null unique`, `title text not null`, `excerpt text not null default ''`, `content text not null default ''`, `blocks jsonb`, `meta_title text not null default ''`, `meta_description text not null default ''`, `image text not null default ''`, `published_at text not null`, `read_time text not null default '4 мин'`, `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()`.
  4. `hero_slides`: `id text primary key`, `image text not null`, `title text not null`, `subtitle text not null default ''`, `button_text text not null default ''`, `link text not null default '/catalog'`, `sort_order integer not null default 1`, `created_at timestamptz not null default now()`.
  5. `reviews`: `id text primary key`, `author text not null`, `city text not null`, `rating integer not null check (rating between 1 and 5)`, `text text not null`, `review_date text not null`, `created_at timestamptz not null default now()`.
  6. `gallery_items`: `id text primary key`, `title text not null`, `category text not null`, `image text not null default ''`, `images text[] not null default '{}'`, `description text`, `created_at timestamptz not null default now()`.
  7. `about_content`: `id text primary key default 'main'`, `hero_title text`, `hero_subtitle text`, `story text`, `warranty_text text`, `production_text text`, `address text`, `phone text`, `whatsapp text`, `instagram text`, `work_hours text`, `sections jsonb`, `materials jsonb not null default '[]'::jsonb`, `created_at`, `updated_at`.
  8. `orders`: `id text primary key`, `product_id text not null`, `product_name text not null`, `size_label text`, `price integer not null default 0`, `customer_name text not null`, `phone text not null`, `comment text not null default ''`, `status text not null default 'new' check (status in ('new', 'in_progress', 'completed'))`, `created_at timestamptz not null default now()`.
- Настроить RLS:
  - На контентных таблицах (`products`, `blog_posts`, `hero_slides`, `reviews`, `gallery_items`, `about_content`, `categories`):
    - `SELECT` разрешён всем (`anon`, `authenticated`).
    - `INSERT`, `UPDATE`, `DELETE` разрешены только `authenticated`.
  - На `orders`:
    - `INSERT` разрешён `anon` и `authenticated` (с ограничением `status = 'new'`).
    - `SELECT`, `UPDATE`, `DELETE` разрешены только `authenticated` (чтобы персональные данные клиентов были доступны только в админке).
- Настроить Storage-бакет `media` (`public = true`) и RLS на `storage.objects`:
  - Публичное чтение (`SELECT`) для `bucket_id = 'media'`.
  - Загрузка, изменение и удаление (`INSERT`, `UPDATE`, `DELETE`) в `bucket_id = 'media'` только для `authenticated`.

---

### 3. Клиенты Supabase, Storage и клиентское сжатие в WebP

#### [NEW] [client.ts](file:///C:/Users/Асхат/Projects/depro-kz/src/lib/supabase/client.ts)
- Синглтон браузерного клиента `getSupabaseBrowserClient()` на базе `createClient` из `@supabase/supabase-js` с понятной ошибкой при отсутствии `NEXT_PUBLIC_SUPABASE_URL` или ключа.

#### [NEW] [server.ts](file:///C:/Users/Асхат/Projects/depro-kz/src/lib/supabase/server.ts)
- Хелпер `createSupabaseServerClient()` для App Router API-роутов и `generateMetadata` (с поддержкой `SUPABASE_SERVICE_ROLE_KEY`, если он задан, или `ANON` / `PUBLISHABLE` ключа без персистенции сессии в памяти).

#### [MODIFY] [utils.ts](file:///C:/Users/Асхат/Projects/depro-kz/src/lib/utils.ts)
- Обновить `compressImageFile` (или добавить `compressImageToWebP(file, maxWidth = 1600, quality = 0.8): Promise<Blob>`):
  - Декодировать изображение в браузере, сохранять пропорции с ограничением ширины до `1600px` (и высоты пропорционально).
  - Не закрашивать фон белым принудительно, чтобы прозрачные PNG кроватей сохраняли альфа-канал при конвертации в `image/webp`.
  - Вызывать `canvas.toBlob(..., "image/webp", 0.8)` с проверкой поддержки WebP и понятными ошибками.

#### [NEW] [storage.ts](file:///C:/Users/Асхат/Projects/depro-kz/src/lib/supabase/storage.ts)
- Функция `uploadImageToStorage(file: File, folder: "products" | "blog" | "slides" | "gallery" | "about"): Promise<string>`:
  - Валидирует MIME-тип (`image/*`) и разумный исходный размер (например, до 20 МБ).
  - Сжимает файл через `compressImageToWebP(file, 1600, 0.8)`.
  - Загружает в бакет `media` по уникальному пути `${folder}/${Date.now()}-${random}.webp` с `contentType: "image/webp"`.
  - Возвращает публичный URL из `supabase.storage.from("media").getPublicUrl(...)`.
  - При ошибке авторизации или бакета выбрасывает понятное сообщение на русском языке.

---

### 4. Слой данных: перевод `store.ts` и `useStoreData.ts` на Supabase

#### [MODIFY] [store.ts](file:///C:/Users/Асхат/Projects/depro-kz/src/lib/store.ts)
- Разделить хранилище на два чётких слоя:
  1. **Клиентский `localStorage` (без изменений поведения):** `getCart`, `addToCart`, `updateCartQuantity`, `removeFromCart`, `clearCart`, `getFavorites`, `toggleFavorite`, `getStoredLocale`, `setStoredLocale`.
  2. **Supabase-слой (асинхронные операции + маппинг snake_case ↔ camelCase):**
     - `fetchCategories()` (чтение таблицы `categories` с fallback на статический массив `CATEGORIES`)
     - `fetchProducts()`, `saveProduct()`, `deleteProduct()`
     - `fetchSlides()`, `saveSlide()`, `deleteSlide()`
     - `fetchBlogPosts()`, `saveBlogPost()`, `deleteBlogPost()`
     - `fetchAbout()`, `saveAbout()`
     - `fetchReviews()`, `saveReview()`, `deleteReview()`
     - `fetchGallery()`, `saveGalleryItem()`, `deleteGalleryItem()`
     - `fetchOrders()`, `updateOrderStatus()`, `deleteOrder()`
     - `seedDatabaseFromDefaults()` (только для авторизованного админа — upsert категорий и начальных данных из `seed.ts` в Supabase)
- Поддерживать реактивный клиентский кэш и `STORE_EVENT`: при успешной мутации в админке кэш обновляется и рассылается `STORE_EVENT`, чтобы все открытые хуки `useStoreData` перерисовались мгновенно без перезагрузки страницы.

#### [MODIFY] [useStoreData.ts](file:///C:/Users/Асхат/Projects/depro-kz/src/lib/useStoreData.ts)
- Расширить или добавить `useSupabaseQuery<T>(key, fetcher, fallback)` / обновить `useStoreData` так, чтобы:
  - Корректно работать и с синхронными `localStorage`-геттерами (корзина, избранное), и с асинхронными загрузчиками Supabase (`categories`, `products`, `posts`, `slides`, `about`, `reviews`, `gallery`, `orders`).
  - Не ломать существующие вызовы на страницах витрины (`page.tsx`, `CatalogView.tsx`, `CategoryCarousel.tsx`, `ProductDetailView.tsx`, `BlogPostView.tsx`, `about/page.tsx`, `blog/page.tsx`, `gallery/page.tsx`, `reviews/page.tsx`, `contacts/page.tsx`, `favorites/page.tsx`, `cart/page.tsx`, `Footer.tsx`, `Header.tsx`, `ProductCard.tsx`).
  - Возвращать предсказуемое состояние, синхронизированное по `STORE_EVENT`, и обрабатывать ошибки сети без падения UI.

#### [MODIFY] [src/app/blog/[slug]/page.tsx](file:///C:/Users/Асхат/Projects/depro-kz/src/app/blog/[slug]/page.tsx) и [src/app/product/[slug]/page.tsx](file:///C:/Users/Асхат/Projects/depro-kz/src/app/product/[slug]/page.tsx)
- В `generateMetadata` сначала запрашивать статью / товар из Supabase через `createSupabaseServerClient()`, а если запись не найдена или Supabase не ответил — использовать fallback на `SEED_BLOG_POSTS` / `SEED_PRODUCTS`.

---

### 5. Заявки и уведомления в Telegram

#### [NEW] [route.ts](file:///C:/Users/Асхат/Projects/depro-kz/src/app/api/orders/route.ts)
- Серверный Route Handler `POST /api/orders`:
  1. Читает и валидирует JSON-тело (`customerName`, `phone`, `productId`, `productName`, `sizeLabel?`, `price`, `comment?`).
  2. Генерирует уникальный `id` (`ord-${Date.now()}-${random}`) и `status: "new"`.
  3. Записывает заявку в таблицу `orders` в Supabase (`status = 'new'`). Если запись в Supabase не удалась — возвращает `500` с понятным текстом ошибки.
  4. Читает `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID` из `process.env`.
  5. Экранирует HTML-символы (`&`, `<`, `>`, `"`, `'`) во всех пользовательских полях (`escapeHtml`).
  6. Формирует аккуратное HTML-сообщение для Telegram (`Новая заявка с сайта DEPRO HOME`, товар/состав корзины, размер, сумма, имя, телефон, комментарий, дата) и отправляет `POST https://api.telegram.org/bot${token}/sendMessage` с `parse_mode: "HTML"`.
  7. Возвращает `{ ok: true, id }` (или понятную ошибку, если отправка в Telegram не настроена / завершилась с ошибкой — с сохранением корректных HTTP-статусов).

#### [MODIFY] [OrderModal.tsx](file:///C:/Users/Асхат/Projects/depro-kz/src/components/catalog/OrderModal.tsx) и [page.tsx](file:///C:/Users/Асхат/Projects/depro-kz/src/app/cart/page.tsx)
- Заменить локальный `saveOrder(...)` на `await fetch("/api/orders", { method: "POST", ... })`.
- Добавить состояния `submitting` (блокировка кнопки и индикатор отправки `Отправка...`) и `error` (аккуратный блок ошибки без потери введённых полей).
- При успехе: показывать блок успеха, очищать форму (`customerName`, `phone`, `comment`), а на странице корзины также очищать корзину (`clearCart()`).
- В `OrderModal.tsx` обновить текст подтверждения (убрать упоминание локального демо-хранилища, сохранив стиль и перевод `RU`/`KZ`).

---

### 6. Защита админ-панели (Supabase Auth) и загрузка WebP-фото

#### [MODIFY] [page.tsx](file:///C:/Users/Асхат/Projects/depro-kz/src/app/admin/page.tsx)
- Убрать `depro_admin_auth`, `sessionStorage` и хардкодный пароль `"admin"`.
- Подключить Supabase Auth:
  - Проверять текущую сессию (`supabase.auth.getSession()`) и подписываться на `supabase.auth.onAuthStateChange(...)`.
  - Показывать состояние загрузки проверки сессии (чтобы не мигала форма входа).
  - Если пользователь не авторизован — показывать форму входа с полями **Email** и **Пароль**, кнопкой «Войти», индикатором загрузки и выводом ошибок авторизации от Supabase (`Неверный email или пароль` и т.п.).
  - Внутри админ-панели:
    - Убрать плашку «Демо-режим (localStorage)», заменить на аккуратную информационную строку с email администратора, кнопкой **«Загрузить стартовый каталог»** (опциональный upsert начальных данных в Supabase) и кнопкой **«Выйти»** (`supabase.auth.signOut()`).
    - Перевести сохранение и удаление товаров на `await saveProduct(...)` / `await deleteProduct(...)` с отображением ошибок/индикатора.

#### [MODIFY] [ImageInputField.tsx](file:///C:/Users/Асхат/Projects/depro-kz/src/components/admin/ImageInputField.tsx)
- Заменить base64 `dataUrl` на `uploadImageToStorage(file, folder)` (сжатие в WebP ≤1600px + загрузка в Supabase Storage).
- Добавить проп `folder` (по умолчанию `"general"` / передавать `"slides"`, `"blog"`, `"about"`), отображать индикатор загрузки (`Сжатие и загрузка...`), блокировать повторный выбор во время загрузки и показывать понятные ошибки.

#### [MODIFY] [ProductEditorModal.tsx](file:///C:/Users/Асхат/Projects/depro-kz/src/components/admin/ProductEditorModal.tsx)
- В `handleUploadFiles` сжимать в WebP и загружать выбранные файлы в Supabase Storage (`folder = "products"`), добавлять полученные публичные URL в `images`.
- Добавить состояния `uploading` и `uploadError` с выводом ошибки пользователю, а `onSave` сделать `async` (с `saving` / обработкой ошибок сохранения).

#### [MODIFY] [AdminSections.tsx](file:///C:/Users/Асхат/Projects/depro-kz/src/components/admin/AdminSections.tsx)
- Во всех вкладках (`AdminSlidesTab`, `AdminBestsellersTab`, `AdminBlogTab`, `AdminAboutTab`, `AdminReviewsTab`, `AdminGalleryTab`, `AdminOrdersTab`) перевести мутации на `async/await` с обработкой ошибок и индикацией сохранения.
- В `AdminGalleryTab` заменить `compressImageFile` на `uploadImageToStorage(file, "gallery")` + добавить отображение ошибки загрузки.
- В `AdminOrdersTab` загружать заявки из Supabase (только для авторизованного администратора) и обновлять статус / удалять заявки в таблице `orders`.
- В `ImageInputField` передавать соответствующий `folder` (`"slides"`, `"blog"`, `"about"`).

#### [MODIFY] [Footer.tsx](file:///C:/Users/Асхат/Projects/depro-kz/src/components/layout/Footer.tsx)
- Убрать/обновить пометку «Демо-витрина» на нейтральную («Официальный каталог · Цены указаны в тенге (₸)» — при желании, сохранив дизайн).

---

## Verification Plan

### Automated Tests & Static Checks
1. **TypeScript & Next.js production build:**
   ```powershell
   npm run lint
   npm run build
   ```
   Обе команды должны завершиться с кодом `0` без ошибок типов, импортов и Next.js сборки.
2. **Проверка API-роута заявок (локальный `next dev` / `next start`):**
   - Отправка валидного `POST /api/orders` и проверка ответа HTTP `200`, записи строки в таблицу `orders` в Supabase и доставки отформатированного сообщения в Telegram-чат.
   - Отправка невалидного payload (пустое имя/телефон) → проверка HTTP `400`.

### Manual Verification (после применения `supabase/schema.sql` и создания admin-пользователя в Supabase Auth)
1. **Витрина:** Открыть `/`, `/catalog`, `/catalog/mattresses`, `/product/[slug]`, `/blog`, `/blog/[slug]`, `/about`, `/reviews`, `/gallery`, `/contacts` — убедиться, что дизайн, анимации, фильтры и переключатель `RU`/`KZ` работают идентично исходной версии, а данные загружаются из Supabase.
2. **Заявки (Модальное окно + Корзина):**
   - На странице товара нажать «Быстрый заказ / Оформить заявку», заполнить форму и отправить → убедиться в наличии спиннера загрузки, сообщения об успехе, очистки формы, появления новой строки со статусом `new` в Supabase `orders` и уведомления в Telegram (включая HTML-символы вроде `<test> & "quote"` в комментарии).
   - Добавить товар в корзину на `/cart` и оформить заказ → убедиться в отправке в Supabase + Telegram и очистке корзины.
3. **Защита `/admin`:**
   - Открыть `/admin` неавторизованным → отображается форма входа по email и паролю, вкладки админки и заявки недоступны.
   - Ввести неверный пароль → отображается понятная ошибка.
   - Войти под созданным пользователем Supabase Auth → открываются все вкладки; нажать «Выйти» → снова отображается форма входа.
4. **Сжатие WebP и Supabase Storage:**
   - Загрузить PNG/JPG изображение >2000px в карточке товара, слайде, статье и галерее → убедиться, что в Supabase Storage (`media`) сохранился файл `.webp` шириной ≤1600px, в карточку подставился публичный URL, а при отсутствии прав/ошибке сети показывается понятное сообщение.
