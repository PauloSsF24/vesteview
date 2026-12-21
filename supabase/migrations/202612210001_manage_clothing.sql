begin;

-- Atualiza a peça e as ocasiões na mesma transação, com as políticas do usuário.
create or replace function public.vesteview_manage_clothing(
  p_id uuid, p_version timestamptz, p_operation text,
  p_fields jsonb, p_occasions uuid[]
) returns boolean
language plpgsql security invoker set search_path = ''
as $$
declare
  v_owner uuid := auth.uid();
  v_item public.clothing_items%rowtype;
begin
  if v_owner is null then return false; end if;
  select * into v_item from public.clothing_items
    where id = p_id and user_id = v_owner and updated_at = p_version
    for update;
  if not found then return false; end if;

  if p_operation = 'delete' then
    delete from public.clothing_items where id = p_id and user_id = v_owner;
    return found;
  end if;
  if p_operation is distinct from 'update' or p_occasions is null
     or jsonb_typeof(p_fields) is distinct from 'object' then
    raise exception 'Dados inválidos' using errcode='22023';
  end if;

  update public.clothing_items set
    name = trim(p_fields->>'name'),
    category_id = (p_fields->>'category_id')::uuid,
    description = p_fields->>'description',
    fabric = p_fields->>'fabric',
    color = p_fields->>'color',
    min_temperature = (p_fields->>'min_temperature')::numeric,
    max_temperature = (p_fields->>'max_temperature')::numeric,
    rain_suitable = (p_fields->>'rain_suitable')::boolean,
    image_path = p_fields->>'image_path'
    where id = p_id and user_id = v_owner;
  if not found then return false; end if;
  delete from public.clothing_occasions where clothing_id = p_id;
  insert into public.clothing_occasions(clothing_id, occasion_id)
    select distinct p_id, x.occasion_id from unnest(p_occasions) as x(occasion_id);
  return true;
end;
$$;
revoke execute on function public.vesteview_manage_clothing(uuid,timestamptz,text,jsonb,uuid[]) from public, anon;
grant execute on function public.vesteview_manage_clothing(uuid,timestamptz,text,jsonb,uuid[]) to authenticated;
notify pgrst, 'reload schema';
commit;
