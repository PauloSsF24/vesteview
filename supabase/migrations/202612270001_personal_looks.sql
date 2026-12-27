begin;

create table public.personal_looks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80 and name !~ '[[:cntrl:]]'),
  piece_ids uuid[] not null check (cardinality(piece_ids) between 1 and 5 and array_ndims(piece_ids)=1),
  revision uuid not null default gen_random_uuid(),
  updated_at timestamptz not null default now()
);
create index personal_looks_owner_recent on public.personal_looks(user_id,updated_at desc,id);

alter table public.personal_looks enable row level security;
revoke all on public.personal_looks from public,anon,authenticated;
grant select,delete on public.personal_looks to authenticated;
grant insert(name,piece_ids),update(name,piece_ids) on public.personal_looks to authenticated;
create policy personal_looks_owner on public.personal_looks for all to authenticated
  using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));

-- As referências ficam na lista mesmo quando uma peça é removida.
-- A interface sinaliza a ausência e permite reparar a composição.
create function public.vv_check_personal_look() returns trigger
language plpgsql security invoker set search_path = ''
as $$
declare
  roles text[];
begin
  if auth.uid() is null or new.user_id is distinct from auth.uid() then
    raise exception 'Sessão inválida';
  end if;
  if new.piece_ids is null or cardinality(new.piece_ids) not between 1 and 5 then
    raise exception 'Quantidade inválida';
  end if;
  select array_agg(k.slot) into roles
    from public.clothing_items c join public.categories k on k.id=c.category_id
    where c.user_id=new.user_id and c.id=any(new.piece_ids);
  if coalesce(cardinality(roles),0) <> cardinality(new.piece_ids)
    or (select count(distinct r) from unnest(roles) as t(r)) <> cardinality(new.piece_ids)
    or not ((roles @> array['full_body'] and not (roles && array['top','bottom']))
      or (roles @> array['top','bottom'] and not (roles && array['full_body']))) then
    raise exception 'Confira as peças do look';
  end if;
  new.name := btrim(new.name);
  new.updated_at := clock_timestamp();
  new.revision := gen_random_uuid();
  return new;
end;
$$;
revoke all on function public.vv_check_personal_look() from public,anon;
grant execute on function public.vv_check_personal_look() to authenticated;
create trigger vv_personal_look_check before insert or update on public.personal_looks
  for each row execute function public.vv_check_personal_look();
notify pgrst, 'reload schema';
commit;
