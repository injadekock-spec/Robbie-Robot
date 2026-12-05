-- =====================================================================
--  De Wiskundefabriek · Supabase-opzet
--  Gebruikt dezelfde klassen, klascodes, leerlingen en hetzelfde
--  leerkrachtaccount als Robbie in Robotland (voer dat script eerst uit).
--  Plak dit volledige script in Supabase → SQL Editor → New query → Run.
--  Je kan het later opnieuw uitvoeren: bestaande gegevens blijven.
--
--  Per leerling en per onderdeel (bv. 'gelijknamig') één rij met:
--    route      'hulp' (standaard) of 'snel' (eerst de toon-het-me-toets)
--    uitdaging  door de juf opengezet (true/false)
--    gegevens   voortgang en fouten, zoals de app ze bijhoudt
--  Leerlingen tikken gewoon hun naam aan: er is geen geheime code.
-- =====================================================================

-- 1. Tabel ---------------------------------------------------------------
create table if not exists public.wiskunde (
  leerling_id uuid not null references public.leerlingen(id) on delete cascade,
  onderdeel   text not null check (onderdeel ~ '^[a-z0-9-]{1,40}$'),
  route       text not null default 'hulp' check (route in ('hulp','snel')),
  uitdaging   boolean not null default false,
  gegevens    jsonb not null default '{}'::jsonb,
  bijgewerkt  timestamptz not null default now(),
  primary key (leerling_id, onderdeel)
);

-- 2. Beveiliging -----------------------------------------------------------
--    Leerlingen lezen of schrijven niets rechtstreeks: alleen via de functies
--    hieronder, met de klascode. De leerkracht beheert alles.
alter table public.wiskunde enable row level security;
drop policy if exists "leerkracht beheert wiskunde" on public.wiskunde;
create policy "leerkracht beheert wiskunde" on public.wiskunde
  for all to authenticated using (public.rr_is_leerkracht()) with check (public.rr_is_leerkracht());

-- 3. Hulpfunctie -----------------------------------------------------------
create or replace function public.wk_in_klas(p_code text, p_leerling uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.leerlingen l join public.klassen k on k.id = l.klas_id
    where l.id = p_leerling and k.code = upper(trim(p_code)));
$$;

-- 4. Functies voor de leerlingen -------------------------------------------
-- Klaslijst (alleen namen en symbolen)
create or replace function public.wk_klas(p_code text)
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'klas', json_build_object('naam', k.naam),
    'leerlingen', coalesce((
      select json_agg(json_build_object('id', l.id, 'naam', l.naam, 'symbool', l.symbool) order by l.volgorde, l.naam)
      from public.leerlingen l where l.klas_id = k.id), '[]'::json))
  from public.klassen k where k.code = upper(trim(p_code));
$$;

-- Eigen voortgang voor één onderdeel ophalen
create or replace function public.wk_laden(p_code text, p_leerling uuid, p_onderdeel text)
returns json language plpgsql security definer set search_path = public as $$
declare r public.wiskunde;
begin
  if not public.wk_in_klas(p_code, p_leerling) then
    raise exception 'onbekende leerling of klascode' using errcode = 'P0002';
  end if;
  insert into public.wiskunde (leerling_id, onderdeel) values (p_leerling, p_onderdeel)
  on conflict do nothing;
  select * into r from public.wiskunde where leerling_id = p_leerling and onderdeel = p_onderdeel;
  return json_build_object('route', r.route, 'uitdaging', r.uitdaging, 'gegevens', r.gegevens);
end;
$$;

-- Voortgang bewaren; geeft de instellingen van de juf terug
create or replace function public.wk_bewaren(p_code text, p_leerling uuid, p_onderdeel text, p_gegevens jsonb)
returns json language plpgsql security definer set search_path = public as $$
declare r public.wiskunde;
begin
  if not public.wk_in_klas(p_code, p_leerling) then
    raise exception 'onbekende leerling of klascode' using errcode = 'P0002';
  end if;
  if p_gegevens is null or jsonb_typeof(p_gegevens) <> 'object' or octet_length(p_gegevens::text) > 20000 then
    raise exception 'ongeldige gegevens' using errcode = '22023';
  end if;
  insert into public.wiskunde as w (leerling_id, onderdeel, gegevens) values (p_leerling, p_onderdeel, p_gegevens)
  on conflict (leerling_id, onderdeel) do update set gegevens = excluded.gegevens, bijgewerkt = now()
  returning * into r;
  return json_build_object('ok', true, 'route', r.route, 'uitdaging', r.uitdaging);
end;
$$;

-- 5. Functies voor de leerkracht ---------------------------------------------
-- Live overzicht van een klas voor één onderdeel
create or replace function public.wk_overzicht(p_code text, p_onderdeel text)
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.rr_is_leerkracht() then
    raise exception 'geen leerkracht' using errcode = '42501';
  end if;
  return (
    select json_build_object('klas', k.naam, 'nu', now(), 'leerlingen', coalesce((
      select json_agg(json_build_object(
        'id', l.id, 'naam', l.naam, 'symbool', l.symbool,
        'route', coalesce(w.route, 'hulp'), 'uitdaging', coalesce(w.uitdaging, false),
        'gegevens', coalesce(w.gegevens, '{}'::jsonb), 'bijgewerkt', w.bijgewerkt)
        order by l.volgorde, l.naam)
      from public.leerlingen l
      left join public.wiskunde w on w.leerling_id = l.id and w.onderdeel = p_onderdeel
      where l.klas_id = k.id), '[]'::json))
    from public.klassen k where k.code = upper(trim(p_code)));
end;
$$;

-- Route en/of uitdaging instellen (p_leerling = null: de hele klas)
create or replace function public.wk_instellen(p_code text, p_onderdeel text, p_leerling uuid, p_route text, p_uitdaging boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.rr_is_leerkracht() then
    raise exception 'geen leerkracht' using errcode = '42501';
  end if;
  if p_route is not null and p_route not in ('hulp','snel') then
    raise exception 'ongeldige route' using errcode = '22023';
  end if;
  insert into public.wiskunde as w (leerling_id, onderdeel, route, uitdaging)
  select l.id, p_onderdeel, coalesce(p_route, 'hulp'), coalesce(p_uitdaging, false)
  from public.leerlingen l join public.klassen k on k.id = l.klas_id
  where k.code = upper(trim(p_code)) and (p_leerling is null or l.id = p_leerling)
  on conflict (leerling_id, onderdeel) do update
    set route = coalesce(p_route, w.route), uitdaging = coalesce(p_uitdaging, w.uitdaging);
end;
$$;

-- Voortgang van één leerling (of de hele klas) wissen; route blijft
create or replace function public.wk_wissen(p_code text, p_onderdeel text, p_leerling uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.rr_is_leerkracht() then
    raise exception 'geen leerkracht' using errcode = '42501';
  end if;
  update public.wiskunde w set gegevens = '{}'::jsonb, uitdaging = false, bijgewerkt = now()
  from public.leerlingen l join public.klassen k on k.id = l.klas_id
  where w.leerling_id = l.id and w.onderdeel = p_onderdeel and k.code = upper(trim(p_code))
    and (p_leerling is null or l.id = p_leerling);
end;
$$;

revoke all on function public.wk_in_klas(text, uuid) from public;
revoke all on function public.wk_klas(text) from public;
revoke all on function public.wk_laden(text, uuid, text) from public;
revoke all on function public.wk_bewaren(text, uuid, text, jsonb) from public;
revoke all on function public.wk_overzicht(text, text) from public;
revoke all on function public.wk_instellen(text, text, uuid, text, boolean) from public;
revoke all on function public.wk_wissen(text, text, uuid) from public;
grant execute on function public.wk_klas(text) to anon, authenticated;
grant execute on function public.wk_laden(text, uuid, text) to anon, authenticated;
grant execute on function public.wk_bewaren(text, uuid, text, jsonb) to anon, authenticated;
grant execute on function public.wk_overzicht(text, text) to authenticated;
grant execute on function public.wk_instellen(text, text, uuid, text, boolean) to authenticated;
grant execute on function public.wk_wissen(text, text, uuid) to authenticated;
-- Supabase geeft anon standaard ook toegang tot nieuwe functies: expliciet afsluiten.
revoke execute on function public.wk_overzicht(text, text) from anon;
revoke execute on function public.wk_instellen(text, text, uuid, text, boolean) from anon;
revoke execute on function public.wk_wissen(text, text, uuid) from anon;
revoke execute on function public.wk_in_klas(text, uuid) from anon, authenticated;
