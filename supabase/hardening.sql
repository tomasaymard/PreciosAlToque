-- =====================================================================
-- Precios al Toque — ajustes de seguridad y rendimiento
-- =====================================================================
-- Pegar en Supabase Dashboard → SQL Editor → Run, después de los demás
-- archivos. Idempotente: se puede correr más de una vez.
--
-- 1. Cierra un hueco en las puntuaciones: al INSERTAR no se podía puntuar el
--    comercio propio, pero al ACTUALIZAR no se controlaba. Alguien podía
--    votar otro comercio y después mover ese voto al suyo.
-- 2. Limita largo y valor de lo que se carga. La app ya lo controla, pero a la
--    API se le puede pegar directo, sin pasar por la app.
-- 3. Aplica las recomendaciones del analizador de Supabase (search_path fijo,
--    auth.uid() evaluado una vez por consulta, índice en ratings.user_id).
-- =====================================================================

begin;

-- --- Funciones de los triggers ---------------------------------------
alter function public.normalize_product_name() set search_path = '';
alter function public.touch_rating() set search_path = '';

-- --- businesses ------------------------------------------------------
drop policy if exists "businesses_insert_own" on public.businesses;
create policy "businesses_insert_own"
  on public.businesses for insert to authenticated
  with check ((select auth.uid()) = owner_id);

drop policy if exists "businesses_update_own" on public.businesses;
create policy "businesses_update_own"
  on public.businesses for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "businesses_delete_own" on public.businesses;
create policy "businesses_delete_own"
  on public.businesses for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- --- prices ----------------------------------------------------------
drop policy if exists "prices_insert_own" on public.prices;
create policy "prices_insert_own"
  on public.prices for insert to authenticated
  with check (
    business_id in (select id from public.businesses where owner_id = (select auth.uid()))
  );

drop policy if exists "prices_update_own" on public.prices;
create policy "prices_update_own"
  on public.prices for update to authenticated
  using (
    business_id in (select id from public.businesses where owner_id = (select auth.uid()))
  )
  with check (
    business_id in (select id from public.businesses where owner_id = (select auth.uid()))
  );

drop policy if exists "prices_delete_own" on public.prices;
create policy "prices_delete_own"
  on public.prices for delete to authenticated
  using (
    business_id in (select id from public.businesses where owner_id = (select auth.uid()))
  );

-- --- ratings ---------------------------------------------------------
drop policy if exists "ratings_insert_own" on public.ratings;
create policy "ratings_insert_own"
  on public.ratings for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and business_id not in (
      select id from public.businesses where owner_id = (select auth.uid())
    )
  );

drop policy if exists "ratings_update_own" on public.ratings;
create policy "ratings_update_own"
  on public.ratings for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and business_id not in (
      select id from public.businesses where owner_id = (select auth.uid())
    )
  );

drop policy if exists "ratings_delete_own" on public.ratings;
create policy "ratings_delete_own"
  on public.ratings for delete to authenticated
  using ((select auth.uid()) = user_id);

create index if not exists ratings_user_idx on public.ratings(user_id);

-- --- Límites de los datos --------------------------------------------
alter table public.businesses drop constraint if exists businesses_name_length;
alter table public.businesses add constraint businesses_name_length
  check (char_length(btrim(name)) between 1 and 80);

alter table public.businesses drop constraint if exists businesses_address_length;
alter table public.businesses add constraint businesses_address_length
  check (char_length(address) <= 120);

alter table public.businesses drop constraint if exists businesses_coords_valid;
alter table public.businesses add constraint businesses_coords_valid
  check (lat between -90 and 90 and lon between -180 and 180);

alter table public.prices drop constraint if exists prices_product_name_length;
alter table public.prices add constraint prices_product_name_length
  check (char_length(product_name) between 1 and 80);

alter table public.prices drop constraint if exists prices_price_check;
alter table public.prices add constraint prices_price_check
  check (price > 0);

commit;
