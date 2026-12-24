begin;
-- A mesma conta pode receber duas solicitações de salvamento simultâneas.
-- A trava dura somente até o fim da transação. RLS permanece ativa.
create or replace function public.vv_save_favorite(
  p_items uuid[], p_name text, p_occasion uuid default null
) returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  owner_id uuid := auth.uid();
  ids uuid[];
  target_id uuid;
  label text := btrim(p_name);
  roles text[];
begin
  if owner_id is null then raise exception 'Sessão inválida'; end if;
  if label is null or char_length(label) not between 1 and 80 or label ~ '[[:cntrl:]]'
    or p_items is null or cardinality(p_items) not between 1 and 5 then
    raise exception 'Dados inválidos';
  end if;
  select array_agg(distinct x order by x) into ids from unnest(p_items) as u(x);
  if cardinality(ids) <> cardinality(p_items) or array_position(ids,null::uuid) is not null then
    raise exception 'Peças inválidas';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(owner_id::text, 0));
  select array_agg(k.slot) into roles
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

  -- Prioriza um favorito existente. Reutiliza looks sem histórico quando possível.
  select o.id into target_id from public.outfits o
    left join public.favorites f on f.user_id=o.user_id and f.outfit_id=o.id
    where o.user_id=owner_id
    and (f.outfit_id is not null or not exists (
      select 1 from public.outfit_history h where h.user_id=owner_id and h.outfit_id=o.id))
    and array(select i.clothing_id from public.outfit_items i
              where i.user_id=owner_id and i.outfit_id=o.id order by i.clothing_id)=ids
    order by (f.outfit_id is not null) desc, o.created_at desc limit 1;

  if target_id is null then
    insert into public.outfits(user_id,name,occasion_id) values(owner_id,label,p_occasion)
      returning id into target_id;
    insert into public.outfit_items(outfit_id,user_id,clothing_id)
      select target_id,owner_id,x from unnest(ids) as u(x);
  elsif exists (select 1 from public.favorites f where f.user_id=owner_id and f.outfit_id=target_id) then
    return target_id;
  else
    update public.outfits set name=label,occasion_id=p_occasion where user_id=owner_id and id=target_id;
  end if;
  insert into public.favorites(user_id,outfit_id) values(owner_id,target_id)
    on conflict(user_id,outfit_id) do nothing;
  return target_id;
end;
$$;
revoke all on function public.vv_save_favorite(uuid[],text,uuid) from public, anon;
grant execute on function public.vv_save_favorite(uuid[],text,uuid) to authenticated;
notify pgrst, 'reload schema';
commit;
