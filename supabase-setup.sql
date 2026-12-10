-- OSS v204 : à exécuter une seule fois dans Supabase > SQL Editor.
-- Sans ça l'app continue de marcher comme avant (photos dans la base, espaces non synchronisés).

-- 1) Stockage des photos (privé : chaque compte ne voit que son dossier)
insert into storage.buckets (id, name, public) values ('photos', 'photos', false)
on conflict (id) do nothing;

create policy "oss photos lire" on storage.objects for select to authenticated
using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "oss photos ajouter" on storage.objects for insert to authenticated
with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- 2) Une ligne par espace de travail (l'espace principal reste dans la table state)
create table if not exists public.ws_state (
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  ws text not null,
  meta jsonb,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (owner, ws)
);
alter table public.ws_state enable row level security;
create policy "oss ws ses lignes" on public.ws_state for all to authenticated
using (owner = auth.uid()) with check (owner = auth.uid());
grant select, insert, update, delete on public.ws_state to authenticated;

-- 3) v210 : nettoyage des photos supprimées (à exécuter une fois, même si 1 et 2 sont déjà faits).
-- Sans ça, l'app essaie le nettoyage mais Supabase refuse simplement : rien n'est cassé.
drop policy if exists "oss photos supprimer" on storage.objects;
create policy "oss photos supprimer" on storage.objects for delete to authenticated
using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
