-- Grinch.exe (kerstescaperoom, Kerst-IT-dienst): live voortgang van de teams voor het digibord.
-- Al uitgevoerd in het Supabase-project op 12/12/2026. Alleen opnieuw uitvoeren bij een nieuw project.
-- Er worden GEEN namen van leerlingen bewaard: een team krijgt een naam die de app samenstelt uit
-- twee vaste woordenlijsten, en hier worden enkel de nummers van die woorden bewaard.
-- Rijen ouder dan 30 dagen worden automatisch gewist.

create table if not exists public.kerst_escape (
  id uuid primary key default gen_random_uuid(),
  spel text not null check (spel ~ '^[A-Z0-9]{4}$'),
  sleutel text not null,
  naam1 smallint not null check (naam1 between 0 and 40),
  naam2 smallint not null check (naam2 between 0 and 40),
  kleur smallint not null default 0 check (kleur between 0 and 11),
  niveau text not null check (niveau in ('junior', 'expert')),
  spelers smallint not null default 1 check (spelers in (1, 2)),
  gegevens jsonb not null default '{}'::jsonb,
  gestart timestamptz not null default now(),
  bijgewerkt timestamptz not null default now()
);
create index if not exists kerst_escape_spel on public.kerst_escape (spel, gestart);
alter table public.kerst_escape enable row level security;
drop policy if exists "leerkracht beheert kerst_escape" on public.kerst_escape;
create policy "leerkracht beheert kerst_escape" on public.kerst_escape for all to authenticated
  using (public.rr_is_leerkracht()) with check (public.rr_is_leerkracht());

-- Een team meldt zich aan met de spelcode van het digibord
create or replace function public.ke_aanmelden(p_spel text, p_naam1 int, p_naam2 int, p_kleur int, p_niveau text, p_spelers int)
returns json language plpgsql security definer set search_path to 'public' as $$
declare v_spel text := upper(trim(coalesce(p_spel, ''))); v_id uuid; v_sl text;
begin
  delete from public.kerst_escape where gestart < now() - interval '30 days';
  if v_spel !~ '^[A-Z0-9]{4}$' then return json_build_object('ok', false, 'fout', 'spelcode'); end if;
  if p_niveau not in ('junior', 'expert') or p_spelers not in (1, 2)
     or p_naam1 not between 0 and 40 or p_naam2 not between 0 and 40 or p_kleur not between 0 and 11 then
    return json_build_object('ok', false, 'fout', 'ongeldig');
  end if;
  if (select count(*) from public.kerst_escape where spel = v_spel and gestart > now() - interval '1 day') >= 60 then
    return json_build_object('ok', false, 'fout', 'vol');
  end if;
  v_sl := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.kerst_escape (spel, sleutel, naam1, naam2, kleur, niveau, spelers)
    values (v_spel, v_sl, p_naam1, p_naam2, p_kleur, p_niveau, p_spelers) returning id into v_id;
  return json_build_object('ok', true, 'id', v_id, 'sleutel', v_sl);
end; $$;

-- Het team bewaart zijn voortgang (alleen met zijn eigen geheime sleutel)
create or replace function public.ke_bewaren(p_id uuid, p_sleutel text, p_gegevens jsonb)
returns json language plpgsql security definer set search_path to 'public' as $$
begin
  if p_gegevens is null or jsonb_typeof(p_gegevens) <> 'object' or length(p_gegevens::text) > 2000 then
    return json_build_object('ok', false, 'fout', 'ongeldig');
  end if;
  update public.kerst_escape set gegevens = p_gegevens, bijgewerkt = now()
    where id = p_id and sleutel = p_sleutel;
  if not found then return json_build_object('ok', false, 'fout', 'onbekend'); end if;
  return json_build_object('ok', true);
end; $$;

-- Het digibord haalt alle teams van een spelcode op (zonder sleutels)
create or replace function public.ke_overzicht(p_spel text)
returns json language sql stable security definer set search_path to 'public' as $$
  select coalesce(json_agg(json_build_object(
      'id', id, 'naam1', naam1, 'naam2', naam2, 'kleur', kleur, 'niveau', niveau, 'spelers', spelers,
      'gegevens', gegevens, 'gestart', gestart, 'bijgewerkt', bijgewerkt) order by gestart), '[]'::json)
  from public.kerst_escape
  where spel = upper(trim(coalesce(p_spel, ''))) and gestart > now() - interval '12 hours';
$$;

revoke all on function public.ke_aanmelden(text, int, int, int, text, int), public.ke_bewaren(uuid, text, jsonb),
  public.ke_overzicht(text) from public;
grant execute on function public.ke_aanmelden(text, int, int, int, text, int), public.ke_bewaren(uuid, text, jsonb),
  public.ke_overzicht(text) to anon, authenticated;
