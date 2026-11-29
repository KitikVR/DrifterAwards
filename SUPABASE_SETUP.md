# Supabase setup (Drifter Awards)

Выполните блоки по порядку в **Supabase → SQL Editor**. Ничего секретного в этот файл вставлять не нужно.

## 1. Tables, view and constraints

```sql
create extension if not exists pgcrypto;

create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  voter_id text not null,
  category text not null,
  creator text not null,
  updated_at timestamptz not null default now()
);

create unique index if not exists votes_voter_category_key
  on public.votes (voter_id, category);

create table if not exists public.suggestions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tiktok text,
  youtube text,
  note text,
  created_at timestamptz not null default now(),
  constraint suggestions_name_not_blank check (length(btrim(name)) > 0),
  constraint suggestions_has_link check (tiktok is not null or youtube is not null)
);

drop view if exists public.vote_counts;
create view public.vote_counts as
select category, creator, count(*)::bigint as total
from public.votes
group by category, creator;
```

> `vote_counts` — публичное агрегированное представление. Оно читается publishable-ключом и не показывает, кто именно проголосовал. Supabase Security Advisor может помечать его как `Security Definer View` — это ожидаемо для публичной статистики и не даёт доступа к строкам `votes`.

## 2. Protected policies (anonymous sign-ins + Turnstile)

Этот блок **заменяет** все старые политики, включая `using (true)`. Выполняйте его только после того, как включите Anonymous Sign-Ins и CAPTCHA в Supabase Auth.

```sql
alter table public.votes enable row level security;
alter table public.suggestions enable row level security;

-- Remove every old policy, whatever it was named.
do $$
declare p record;
begin
  for p in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public' and tablename in ('votes', 'suggestions')
  loop
    execute format('drop policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
  end loop;
end $$;

-- A visitor can only see/change/delete their own votes.
create policy votes_select_own on public.votes
  for select to authenticated using (voter_id = auth.uid()::text);
create policy votes_insert_own on public.votes
  for insert to authenticated with check (voter_id = auth.uid()::text);
create policy votes_update_own on public.votes
  for update to authenticated
  using (voter_id = auth.uid()::text)
  with check (voter_id = auth.uid()::text);
create policy votes_delete_own on public.votes
  for delete to authenticated using (voter_id = auth.uid()::text);

-- Suggestions are accepted only from verified (Turnstile) sessions.
create policy suggestions_insert_auth on public.suggestions
  for insert to authenticated
  with check (
    length(btrim(name)) > 0
    and (tiktok is not null or youtube is not null)
  );

-- Public reads: only the aggregate view.
revoke all on public.votes from anon;
revoke all on public.suggestions from anon;
grant select, insert, update, delete on public.votes to authenticated;
grant insert on public.suggestions to authenticated;
grant select on public.vote_counts to anon, authenticated;

notify pgrst, 'reload schema';
```

## 3. Supabase Auth settings (in dashboard, not SQL)

1. **Authentication → Sign In / Providers → Anonymous** — enable.
2. Create an **Invisible** Cloudflare Turnstile widget for hostname `kitikvr.github.io`.
3. Put the **Site key** into `site/data/config.js` → `turnstileSiteKey` and deploy it.
4. **Authentication → Attack Protection → Captcha** — enable, choose Cloudflare Turnstile, paste the **Secret key**, Save.

Never put the Turnstile Secret key, `service_role` or `sb_secret_...` in any frontend file.

## 4. Verify

- `POST /auth/v1/signup` returns `200` with an `access_token`.
- Vote requests send `Authorization: Bearer <access_token>`.
- `votes.voter_id` in Table Editor equals the anonymous user's UUID.
- Statistics still load (`vote_counts` returns rows).
- Security Advisor: `RLS Policy Always True` warnings are gone.
