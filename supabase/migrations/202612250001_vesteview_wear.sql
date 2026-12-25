begin;
alter table public.outfit_history
  add column if not exists wear_day date generated always as ((worn_at at time zone 'America/Sao_Paulo')::date) stored,
  add column if not exists piece_ids uuid[],
  add column if not exists piece_names text[],
  add column if not exists look_name text;

-- Registros antigos sem composição permanecem intactos.
create unique index if not exists vv_wear_once on public.outfit_history(user_id,wear_day,piece_ids)
  where piece_ids is not null;

create or replace function public.vv_record_wear(
  p_items uuid[], p_name text, p_day date, p_occasion uuid default null
) returns text
language plpgsql security invoker set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  ids uuid[];
  target_id uuid;
  label text := btrim(p_name);
  roles text[];
  names text[];
  today date := (now() at time zone 'America/Sao_Paulo')::date;
begin
  if owner_id is null then raise exception 'Sessão inválida'; end if;
  if p_day is null or not isfinite(p_day) or p_day > today or p_day < date '0001-01-01' then
    raise exception 'Data inválida';
  end if;
  if label is null or char_length(label) not between 1 and 80 or label ~ '[[:cntrl:]]'
    or p_items is null or cardinality(p_items) not between 1 and 5 then
    raise exception 'Dados inválidos';
  end if;
  select array_agg(distinct x order by x) into ids from unnest(p_items) as u(x);
  if cardinality(ids) <> cardinality(p_items) or array_position(ids,null::uuid) is not null then
    raise exception 'Peças inválidas';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(owner_id::text, 0));
  perform 1 from public.clothing_items c where c.user_id=owner_id and c.id=any(ids) order by c.id for share;
  select array_agg(k.slot),array_agg(c.name order by c.id) into roles,names
    from public.clothing_items c join public.categories k on k.id=c.category_id
    where c.user_id=owner_id and c.id=any(ids)
    and (p_occasion is null or exists (
      select 1 from public.clothing_occasions co where co.clothing_id=c.id and co.occasion_id=p_occasion
    ));
  if coalesce(cardinality(roles),0) <> cardinality(ids)
    or (select count(distinct r) from unnest(roles) as t(r)) <> cardinality(ids)
    or not ((roles @> array['full_body'] and not (roles && array['top','bottom']))
      or (roles @> array['top','bottom'] and not (roles && array['full_body']))) then
    raise exception 'Confira as peças e a ocasião';
  end if;

  if exists (select 1 from public.outfit_history h
    where h.user_id=owner_id and h.wear_day=p_day and h.piece_ids=ids) then
    return 'duplicate';
  end if;
  -- Reutiliza a combinação sem editar o favorito.
  select o.id into target_id from public.outfits o
    left join public.favorites f on f.user_id=o.user_id and f.outfit_id=o.id
    where o.user_id=owner_id
    and array(select i.clothing_id from public.outfit_items i
              where i.user_id=owner_id and i.outfit_id=o.id order by i.clothing_id)=ids
    order by (f.outfit_id is not null) desc, o.created_at desc limit 1;

  if target_id is null then
    insert into public.outfits(user_id,name,occasion_id) values(owner_id,label,p_occasion)
      returning id into target_id;
    insert into public.outfit_items(outfit_id,user_id,clothing_id)
      select target_id,owner_id,x from unnest(ids) as u(x);
  end if;
  insert into public.outfit_history(outfit_id,user_id,worn_at,piece_ids,piece_names,look_name)
  values(target_id,owner_id,case when p_day=today then now()
    else (p_day + time '12:00') at time zone 'America/Sao_Paulo' end,ids,names,label)
  on conflict (user_id,wear_day,piece_ids) where piece_ids is not null do nothing;
  if not found then return 'duplicate'; end if;
  return 'saved';
end;
$$;
revoke all on function public.vv_record_wear(uuid[],text,date,uuid) from public, anon;
grant execute on function public.vv_record_wear(uuid[],text,date,uuid) to authenticated;
notify pgrst, 'reload schema';
commit;
