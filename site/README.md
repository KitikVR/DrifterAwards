# DRIFTER AWARDS

Статический сайт голосования за контент-креаторов Orion Drift. HTML + CSS + JS, без сборки и зависимостей. Интерфейс на английском языке.

## Категории

| Категория | Кто в номинации |
| --- | --- |
| Funniest Creator | все 15 |
| Best Editing | все 15 |
| Best Animator | только Lun0o и KitikVR |
| Most Skilled | все 15 |
| GOAT of Orion Drift | все 15 |
| Best 2D Artist | только Purple_astro и TwentySeven |
| Game News Creator | все 15 |

Старые категории **Best Intro** и **Community Icon** удалены.

## Структура

```
site/
├── index.html          # разметка, тексты, заголовок страницы
├── styles.css          # все стили
├── script.js           # категории, голосование, каталог, эффекты
├── data/
│   ├── creators.js     # СПИСОК КРЕАТОРОВ — правим в первую очередь
│   └── assets.js       # пути к лого и фонам
└── assets/
    ├── avatars/        # аватарки креаторов
    ├── brand/          # логотип → ORION_DRIFT_O_icon.png
    ├── title/          # старая картинка названия игры (не используется)
    └── backgrounds/    # фоны Orion Drift
```

## Как работает голосование

- Один голос в категории. Повторный клик по выбранному номинанту отменяет голос.
- Голоса хранятся в `localStorage` браузера под ключом `drifter-awards-votes-v2`.
- Бэкенда нет: результаты **не общие** для всех посетителей. Каждый видит только свои выборы.
- **Copy my picks** копирует все 7 выборов текстом, **Reset votes** очищает их.
- Внизу ballot-панели есть прогресс: 7 точек и счётчик `0/7`.
- Категории и списки номинантов задаются в массиве `CATEGORIES` в начале `script.js`. `ALL_NAMES` — автоматический список всех креаторов из `data/creators.js`.

## Как добавить креатора

Открой `data/creators.js` и скопируй блок:

```js
{
  name: "NEON RIDER",                       // имя или ник
  handle: "@neonrider",                     // @ник, можно ""
  description: "Короткое описание канала.", // можно ""
  avatar: "assets/avatars/neon.jpg",        // можно "" — тогда инициалы
  tiktok: "https://www.tiktok.com/@neonrider",
  youtube: "https://www.youtube.com/@neonrider",
  discord: "https://discord.gg/neonrider",  // можно ""
  featured: true                            // декоративный огненный бейдж
}
```

Ссылки можно писать без `https://` — скрипт добавит протокол. Пустая строка убирает кнопку платформы.
Аватарки — квадратные PNG/JPG/WEBP в `assets/avatars/`; если файла нет, покажутся инициалы.

## Просмотр локально

Открой `index.html` в браузере — сервер не нужен.
Для телефона: `python -m http.server 8000` в папке `site/`.

## Как опубликовать через GitHub Pages

1. Создай публичный репозиторий, например `drifter-awards`.
2. Загрузи **содержимое папки `site/`** в корень репозитория: `Add file → Upload files`, выдели все файлы и папки внутри `site/`.
3. Зайди в `Settings → Pages`.
4. **Build and deployment**: Source — **Deploy from a branch**, Branch — `main`, папка **/ (root)**. Нажми Save.
5. Через 1–2 минуты сайт будет доступен по адресу `https://ТВОЙ_ЛОГИН.github.io/drifter-awards/`.

Любой push в `main` автоматически обновляет сайт. Сборка не нужна.

## Как сделать общую статистику голосов

GitHub Pages умеет только раздавать статические файлы — сам по себе он не принимает голоса. Сейчас голоса локальные. Есть три рабочих пути:

### Вариант 1 — Google Forms / Tally (самый простой)

1. Создай форму с 7 вопросами-выборами (по одному на категорию).
2. Включи приём ответов в Google Таблицу.
3. В сайт добавь кнопку «Submit official vote» со ссылкой на форму.
4. Статистику считай в Google Таблице или через `_gap=/Charts/...`-ссылку/публикацию Range как CSV.

Плюсы: бесплатно, без кода. Минусы: голоса и сайт разделены, нужно нажимать отдельную кнопку.

### Вариант 2 — Supabase (рекомендую для Dashboard)

1. Создай проект на supabase.com.
2. В SQL-редакторе:

```sql
create table votes (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  creator text not null,
  created_at timestamptz default now()
);

alter table votes enable row level security;
create policy "allow anonymous votes"
  on votes for insert to anon with check (true);
```

3. Создай представление для статистики:

```sql
create view vote_counts as
select category, creator, count(*) as total
from votes
group by category, creator;
```

4. Дай `anon` право `select` только на `vote_counts` (не на `votes`).
5. В `script.js` после `saveVotes()` отправь выбранную пару:

```js
fetch("https://ТВОЙ-ПРОЕКТ.supabase.co/rest/v1/votes", {
  method: "POST",
  headers: {
    "apikey": "ТВОЙ_ANON_KEY",
    "Authorization": "Bearer ТВОЙ_ANON_KEY",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({ category: category.id, creator: name })
});
```

Anon-ключ можно держать во фронтенде: безопасность обеспечивает RLS. Для «одного голоса с браузера» добавь в `votes` поле `voter_id` (UUID в `localStorage`) и уникальный индекс `(voter_id, category)`.

### Вариант 3 — формы с бэкендом (Netlify Forms / Formspree)

Форма отправляет ответы на сервис, оттуда их можно выгрузить в CSV. Хорошо для ручного подсчёта, хуже для живого дашборда.

**Важно:** не храни во фронтенде токены GitHub и не пытайся писать в Issues/commits из браузера — это небезопасно. Для настоящей статистики нужна база данных или сервис форм.

## Полезное

- Поиск по каталогу открывается клавишей `/`. Фильтры **TikTok / YouTube**; фильтра по Discord намеренно нет.
- Клик по карточке каталога открывает фокус-режим; закрытие — фон, × или Escape.
- Карточки-номинации увеличены: аватар 64 px, крупное имя, медаль с номером, подсветка выбора.
- Карточки плавно поднимаются при наведении; каталог-карточки плавно масштабируются при открытии.
- Курсор: точка ровно под мышью, без отстающих частиц; искры и ударная волна только по клику.
- Огненный бейдж декоративный и никуда не ведёт.
- Вступление короткое: появление блоков ~0,42 с, принудительный показ всего через 0,8 с.
- При скролле фон уходит вверх и темнеет; верхней полосы прогресса нет.
