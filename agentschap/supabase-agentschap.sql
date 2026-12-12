-- Operatie Denkwerk: opslag van de voortgang, agentnamen en het klassement.
-- Al uitgevoerd in het Supabase-project op 12/12/2026. Alleen opnieuw uitvoeren bij een nieuw project.
-- Gebruikt dezelfde klassen, leerlingen en leerkrachten als Robotland, Raketrace en de Denkdoos,
-- en de hulpfuncties mt_in_klas, mt_hash en rr_is_leerkracht (zie maaltafels/supabase-maaltafels.sql).

create table if not exists public.agentschap (
  leerling_id uuid primary key references public.leerlingen(id) on delete cascade,
  pin_hash text,
  mislukt smallint not null default 0,
  geblokkeerd_tot timestamptz,
  agentnaam text,
  kleur text,
  gegevens jsonb not null default '{}'::jsonb,
  instellingen jsonb not null default '{}'::jsonb,
  bijgewerkt timestamptz not null default now()
);
alter table public.agentschap enable row level security;
drop policy if exists "leerkracht beheert agentschap" on public.agentschap;
create policy "leerkracht beheert agentschap" on public.agentschap for all to authenticated
  using (public.rr_is_leerkracht()) with check (public.rr_is_leerkracht());

-- hulpfunctie: klopt de prentjescode?
create or replace function public.ab_ok(p_leerling uuid, p_pin text) returns boolean
language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.agentschap where leerling_id = p_leerling and pin_hash is not null
                 and pin_hash = public.mt_hash(p_leerling, 'ab' || coalesce(p_pin, '')));
$$;
revoke all on function public.ab_ok(uuid, text) from public, anon, authenticated;

-- Klas en leerlingen opzoeken met de klascode
create or replace function public.ab_klas(p_code text) returns json
language sql stable security definer set search_path to 'public' as $$
  select json_build_object(
    'klas', json_build_object('id', k.id, 'naam', k.naam),
    'leerlingen', coalesce((
        select json_agg(json_build_object('id', l.id, 'naam', l.naam, 'symbool', l.symbool,
                 'heeft_code', exists (select 1 from public.agentschap s where s.leerling_id = l.id and s.pin_hash is not null))
               order by l.volgorde, l.naam)
        from public.leerlingen l where l.klas_id = k.id), '[]'::json))
  from public.klassen k where k.code = upper(trim(p_code));
$$;

create or replace function public.ab_code_kiezen(p_code text, p_leerling uuid, p_pin text) returns json
language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.mt_in_klas(p_code, p_leerling) then return json_build_object('ok', false, 'fout', 'onbekend'); end if;
  if p_pin is null or p_pin !~ '^[0-8]{3}$' then return json_build_object('ok', false, 'fout', 'ongeldige_code'); end if;
  insert into public.agentschap as s (leerling_id, pin_hash) values (p_leerling, public.mt_hash(p_leerling, 'ab' || p_pin))
  on conflict (leerling_id) do update set pin_hash = excluded.pin_hash, mislukt = 0, geblokkeerd_tot = null where s.pin_hash is null;
  if not found then return json_build_object('ok', false, 'fout', 'code_bestaat'); end if;
  return (select json_build_object('ok', true, 'gegevens', gegevens, 'instellingen', instellingen, 'agentnaam', agentnaam, 'kleur', kleur)
          from public.agentschap where leerling_id = p_leerling);
end; $$;

create or replace function public.ab_laden(p_code text, p_leerling uuid, p_pin text) returns json
language plpgsql security definer set search_path to 'public' as $$
declare r public.agentschap%rowtype;
begin
  if not public.mt_in_klas(p_code, p_leerling) then return json_build_object('ok', false, 'fout', 'onbekend'); end if;
  select * into r from public.agentschap where leerling_id = p_leerling;
  if not found or r.pin_hash is null then return json_build_object('ok', false, 'fout', 'geen_code'); end if;
  if r.geblokkeerd_tot is not null and r.geblokkeerd_tot > now() then return json_build_object('ok', false, 'fout', 'geblokkeerd'); end if;
  if p_pin is null or r.pin_hash <> public.mt_hash(p_leerling, 'ab' || p_pin) then
    update public.agentschap
      set geblokkeerd_tot = case when mislukt + 1 >= 5 then now() + interval '2 minutes' else null end,
          mislukt = case when mislukt + 1 >= 5 then 0 else mislukt + 1 end
      where leerling_id = p_leerling;
    return json_build_object('ok', false, 'fout', 'foute_code');
  end if;
  update public.agentschap set mislukt = 0, geblokkeerd_tot = null where leerling_id = p_leerling;
  return json_build_object('ok', true, 'gegevens', r.gegevens, 'instellingen', r.instellingen, 'agentnaam', r.agentnaam, 'kleur', r.kleur);
end; $$;

create or replace function public.ab_bewaren(p_code text, p_leerling uuid, p_pin text, p_gegevens jsonb) returns json
language plpgsql security definer set search_path to 'public' as $$
declare r public.agentschap%rowtype;
begin
  if not public.mt_in_klas(p_code, p_leerling) then return json_build_object('ok', false, 'fout', 'onbekend'); end if;
  if p_gegevens is null or jsonb_typeof(p_gegevens) <> 'object' or length(p_gegevens::text) > 400000 then
    return json_build_object('ok', false, 'fout', 'ongeldige_gegevens');
  end if;
  update public.agentschap set gegevens = p_gegevens, bijgewerkt = now()
    where leerling_id = p_leerling and public.ab_ok(p_leerling, p_pin) returning * into r;
  if not found then return json_build_object('ok', false, 'fout', 'foute_code'); end if;
  return json_build_object('ok', true, 'instellingen', r.instellingen);
end; $$;

-- Agentnaam kiezen (uniek binnen de klas)
create or replace function public.ab_agentnaam(p_code text, p_leerling uuid, p_pin text, p_naam text, p_kleur text) returns json
language plpgsql security definer set search_path to 'public' as $$
declare v_klas uuid;
begin
  if not public.mt_in_klas(p_code, p_leerling) then return json_build_object('ok', false, 'fout', 'onbekend'); end if;
  if not public.ab_ok(p_leerling, p_pin) then return json_build_object('ok', false, 'fout', 'foute_code'); end if;
  if p_naam is null or p_naam !~ '^Agent [A-Za-zÀ-ÿ ]{3,40}$' or p_kleur !~ '^#[0-9a-fA-F]{6}$' then
    return json_build_object('ok', false, 'fout', 'ongeldig');
  end if;
  select klas_id into v_klas from public.leerlingen where id = p_leerling;
  if exists (select 1 from public.agentschap s join public.leerlingen l on l.id = s.leerling_id
             where l.klas_id = v_klas and s.leerling_id <> p_leerling and lower(s.agentnaam) = lower(p_naam)) then
    return json_build_object('ok', false, 'fout', 'bezet');
  end if;
  update public.agentschap set agentnaam = p_naam, kleur = p_kleur where leerling_id = p_leerling;
  return json_build_object('ok', true);
end; $$;

-- Klassement: alleen agentnamen, nooit echte namen
create or replace function public.ab_klassement(p_code text, p_leerling uuid, p_pin text) returns json
language plpgsql stable security definer set search_path to 'public' as $$
declare v_maandag date := date_trunc('week', (now() at time zone 'Europe/Brussels'))::date;
begin
  if not public.mt_in_klas(p_code, p_leerling) then return json_build_object('ok', false, 'fout', 'onbekend'); end if;
  if not public.ab_ok(p_leerling, p_pin) then return json_build_object('ok', false, 'fout', 'foute_code'); end if;
  return json_build_object('ok', true, 'lijst', coalesce((
    select json_agg(x order by x.week desc, x.totaal desc) from (
      select s.agentnaam as naam, s.kleur, s.leerling_id = p_leerling as ik,
             coalesce((s.gegevens->>'xp')::int, 0) as totaal,
             coalesce((select sum((e.value)::int) from jsonb_each_text(case when jsonb_typeof(s.gegevens->'xpd') = 'object' then s.gegevens->'xpd' else '{}'::jsonb end) e
                       where e.key ~ '^\d{4}-\d{2}-\d{2}$' and e.value ~ '^\d+$' and e.key::date >= v_maandag), 0) as week
      from public.agentschap s join public.leerlingen l on l.id = s.leerling_id join public.klassen k on k.id = l.klas_id
      where k.code = upper(trim(p_code)) and s.agentnaam is not null) x), '[]'::json));
end; $$;

-- Alleen voor leerkrachten
create or replace function public.ab_overzicht(p_code text) returns json
language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.rr_is_leerkracht() then raise exception 'alleen voor leerkrachten' using errcode = '42501'; end if;
  return coalesce((
    select json_agg(json_build_object('id', l.id, 'naam', l.naam, 'symbool', l.symbool, 'heeft_code', s.pin_hash is not null,
             'agentnaam', s.agentnaam, 'kleur', s.kleur, 'gegevens', coalesce(s.gegevens, '{}'::jsonb),
             'instellingen', coalesce(s.instellingen, '{}'::jsonb), 'bijgewerkt', s.bijgewerkt) order by l.volgorde, l.naam)
    from public.leerlingen l join public.klassen k on k.id = l.klas_id
    left join public.agentschap s on s.leerling_id = l.id
    where k.code = upper(trim(p_code))), '[]'::json);
end; $$;

create or replace function public.ab_instellingen(p_leerling uuid, p_instellingen jsonb) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.rr_is_leerkracht() then raise exception 'alleen voor leerkrachten' using errcode = '42501'; end if;
  if p_instellingen is null or jsonb_typeof(p_instellingen) <> 'object' or length(p_instellingen::text) > 5000 then raise exception 'ongeldige instellingen'; end if;
  insert into public.agentschap as s (leerling_id, instellingen) values (p_leerling, p_instellingen)
  on conflict (leerling_id) do update set instellingen = excluded.instellingen;
end; $$;

-- instellingen voor de hele klas samenvoegen (bestaande sleutels worden overschreven)
create or replace function public.ab_instellingen_klas(p_code text, p_instellingen jsonb) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.rr_is_leerkracht() then raise exception 'alleen voor leerkrachten' using errcode = '42501'; end if;
  if p_instellingen is null or jsonb_typeof(p_instellingen) <> 'object' or length(p_instellingen::text) > 5000 then raise exception 'ongeldige instellingen'; end if;
  insert into public.agentschap as s (leerling_id, instellingen)
    select l.id, p_instellingen from public.leerlingen l join public.klassen k on k.id = l.klas_id where k.code = upper(trim(p_code))
  on conflict (leerling_id) do update set instellingen = s.instellingen || excluded.instellingen;
end; $$;

create or replace function public.ab_code_wissen(p_leerling uuid) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.rr_is_leerkracht() then raise exception 'alleen voor leerkrachten' using errcode = '42501'; end if;
  update public.agentschap set pin_hash = null, mislukt = 0, geblokkeerd_tot = null where leerling_id = p_leerling;
end; $$;

create or replace function public.ab_voortgang_wissen(p_leerling uuid) returns void
language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.rr_is_leerkracht() then raise exception 'alleen voor leerkrachten' using errcode = '42501'; end if;
  update public.agentschap set gegevens = '{}'::jsonb, agentnaam = null, kleur = null, bijgewerkt = now() where leerling_id = p_leerling;
end; $$;

revoke all on function public.ab_overzicht(text), public.ab_instellingen(uuid, jsonb), public.ab_instellingen_klas(text, jsonb),
  public.ab_code_wissen(uuid), public.ab_voortgang_wissen(uuid) from public, anon;
grant execute on function public.ab_overzicht(text), public.ab_instellingen(uuid, jsonb), public.ab_instellingen_klas(text, jsonb),
  public.ab_code_wissen(uuid), public.ab_voortgang_wissen(uuid) to authenticated;
revoke all on function public.ab_klas(text), public.ab_code_kiezen(text, uuid, text), public.ab_laden(text, uuid, text),
  public.ab_bewaren(text, uuid, text, jsonb), public.ab_agentnaam(text, uuid, text, text, text), public.ab_klassement(text, uuid, text) from public;
grant execute on function public.ab_klas(text), public.ab_code_kiezen(text, uuid, text), public.ab_laden(text, uuid, text),
  public.ab_bewaren(text, uuid, text, jsonb), public.ab_agentnaam(text, uuid, text, text, text), public.ab_klassement(text, uuid, text) to anon, authenticated;
