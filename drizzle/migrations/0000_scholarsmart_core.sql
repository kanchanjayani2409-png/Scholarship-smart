
create type public.app_role as enum ('admin', 'student');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Read own roles or admin" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert roles" on public.user_roles for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete roles" on public.user_roles for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')) and user_id <> (select auth.uid()));
grant insert, delete on public.user_roles to authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  phone text,
  date_of_birth date,
  gender text,
  state text,
  district text,
  institution text,
  course text,
  education_level text,
  year_of_study int,
  family_income numeric,
  academic_score numeric,
  score_type text not null default 'percentage',
  category text,
  is_disabled boolean not null default false,
  skills text[] not null default '{}',
  preferences text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Read own profile or admin" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Update own profile or admin" on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')))
  with check (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), coalesce(new.email, ''));
  insert into public.user_roles (user_id, role) values (new.id, 'student');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

create table public.scholarships (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  provider text not null,
  provider_type text not null default 'Government',
  description text not null default '',
  benefits text not null default '',
  amount numeric not null default 0,
  amount_note text,
  education_levels text[] not null default '{}',
  states text[] not null default '{}',
  categories text[] not null default '{}',
  genders text[] not null default '{}',
  income_limit numeric,
  min_score numeric,
  disability_only boolean not null default false,
  eligibility_criteria text not null default '',
  required_documents text[] not null default '{}',
  deadline date,
  official_link text,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  is_demo boolean not null default false,
  verification_status text not null default 'pending',
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index scholarships_deadline_idx on public.scholarships (deadline);
grant select on public.scholarships to anon;
grant select, insert, update, delete on public.scholarships to authenticated;
grant all on public.scholarships to service_role;
alter table public.scholarships enable row level security;
create policy "Public reads published" on public.scholarships for select to anon using (is_published);
create policy "Users read published or admin all" on public.scholarships for select to authenticated
  using (is_published or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert scholarships" on public.scholarships for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update scholarships" on public.scholarships for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete scholarships" on public.scholarships for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create trigger scholarships_touch before update on public.scholarships for each row execute function public.touch_updated_at();

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  scholarship_id uuid not null references public.scholarships(id) on delete cascade,
  status text not null default 'not_started',
  applied_date date,
  reminder_date date,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, scholarship_id)
);
create index applications_scholarship_idx on public.applications (scholarship_id);
grant select, insert, update, delete on public.applications to authenticated;
grant all on public.applications to service_role;
alter table public.applications enable row level security;
create policy "Own applications read or admin" on public.applications for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Own applications insert" on public.applications for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Own applications update" on public.applications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Own applications delete" on public.applications for delete to authenticated using (user_id = (select auth.uid()));
create trigger applications_touch before update on public.applications for each row execute function public.touch_updated_at();

create table public.eligibility_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  answers jsonb not null,
  results jsonb not null,
  created_at timestamptz not null default now()
);
create index eligibility_results_user_idx on public.eligibility_results (user_id, created_at desc);
grant select, insert, delete on public.eligibility_results to authenticated;
grant all on public.eligibility_results to service_role;
alter table public.eligibility_results enable row level security;
create policy "Own results read" on public.eligibility_results for select to authenticated using (user_id = (select auth.uid()));
create policy "Own results insert" on public.eligibility_results for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Own results delete" on public.eligibility_results for delete to authenticated using (user_id = (select auth.uid()));

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  doc_type text not null,
  file_name text not null,
  file_path text not null,
  file_size bigint not null default 0,
  mime_type text,
  created_at timestamptz not null default now()
);
create index documents_user_idx on public.documents (user_id, created_at desc);
grant select, insert, delete on public.documents to authenticated;
grant all on public.documents to service_role;
alter table public.documents enable row level security;
create policy "Own docs read" on public.documents for select to authenticated using (user_id = (select auth.uid()));
create policy "Own docs insert" on public.documents for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Own docs delete" on public.documents for delete to authenticated using (user_id = (select auth.uid()));

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null default 'info',
  title text not null,
  body text not null default '',
  link text,
  ref_key text,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, ref_key)
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
grant select, update, delete on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;
create policy "Own notifications read" on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy "Own notifications update" on public.notifications for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Own notifications delete" on public.notifications for delete to authenticated using (user_id = (select auth.uid()));

-- Status change notifications
create or replace function public.notify_application_status()
returns trigger language plpgsql security definer set search_path = public as $$
declare t text;
begin
  if new.status is distinct from old.status then
    select title into t from public.scholarships where id = new.scholarship_id;
    insert into public.notifications (user_id, type, title, body, link)
    values (new.user_id, 'status', 'Tracker status updated',
      'You marked "' || coalesce(t,'a scholarship') || '" as ' || replace(new.status,'_',' ') || '. ScholarSmart does not submit applications for you.',
      '/tracker');
  end if;
  return new;
end $$;
create trigger applications_status_notify after update on public.applications for each row execute function public.notify_application_status();

-- New matching scholarship notifications
create or replace function public.notify_new_scholarship()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.is_published and new.verification_status = 'verified'
     and (tg_op = 'INSERT' or not (old.is_published and old.verification_status = 'verified')) then
    insert into public.notifications (user_id, type, title, body, link, ref_key)
    select p.id, 'match', 'New scholarship that may match you',
      '"' || new.title || '" by ' || new.provider || ' looks relevant to your profile. Check eligibility before applying.',
      '/scholarships/' || new.id, 'match:' || new.id
    from public.profiles p
    where (cardinality(new.states) = 0 or p.state = any(new.states))
      and (cardinality(new.categories) = 0 or p.category = any(new.categories))
      and (cardinality(new.education_levels) = 0 or p.education_level = any(new.education_levels))
      and (new.income_limit is null or p.family_income is null or p.family_income <= new.income_limit)
    on conflict (user_id, ref_key) do nothing;
  end if;
  return new;
end $$;
create trigger scholarships_notify after insert or update on public.scholarships for each row execute function public.notify_new_scholarship();

-- Deadline reminders, generated on demand for the calling user
create or replace function public.generate_deadline_notifications()
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  insert into public.notifications (user_id, type, title, body, link, ref_key)
  select a.user_id, 'deadline', 'Deadline approaching',
    '"' || s.title || '" closes on ' || to_char(s.deadline, 'DD Mon YYYY') || '. Apply on the official website before then.',
    '/tracker', 'deadline:' || a.id || ':' || s.deadline
  from public.applications a join public.scholarships s on s.id = a.scholarship_id
  where a.user_id = auth.uid() and a.status in ('not_started','in_progress')
    and s.deadline between current_date and current_date + 14
  on conflict (user_id, ref_key) do nothing;
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.generate_deadline_notifications() from public, anon;
grant execute on function public.generate_deadline_notifications() to authenticated;

-- Admin statistics
create or replace function public.admin_stats()
returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.has_role(auth.uid(), 'admin') then raise exception 'not authorized'; end if;
  return json_build_object(
    'students', (select count(*) from public.user_roles where role = 'student'),
    'scholarships', (select count(*) from public.scholarships),
    'verified', (select count(*) from public.scholarships where verification_status = 'verified'),
    'pending', (select count(*) from public.scholarships where verification_status = 'pending'),
    'applications', (select count(*) from public.applications),
    'by_status', (select coalesce(json_object_agg(status, c), '{}') from (select status, count(*) c from public.applications group by status) x),
    'documents', (select count(*) from public.documents)
  );
end $$;
revoke execute on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;

-- Storage policies for private documents bucket (files stored under <user_id>/...)
create policy "Own document files read" on storage.objects for select to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Own document files insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Own document files delete" on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
