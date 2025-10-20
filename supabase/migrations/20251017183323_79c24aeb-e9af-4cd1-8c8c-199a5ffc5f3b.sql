-- Create profiles table for user data
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  did text unique not null,
  email text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on profiles
alter table public.profiles enable row level security;

-- Profiles policies
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Create credential_type enum
create type public.credential_type as enum ('education', 'health', 'identity', 'employment', 'other');

-- Create credentials table
create table public.credentials (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  type credential_type not null,
  title text not null,
  issuer text not null,
  issued_date date not null,
  expiry_date date,
  description text,
  verified boolean default false,
  file_url text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS on credentials
alter table public.credentials enable row level security;

-- Credentials policies
create policy "Users can view their own credentials"
  on public.credentials for select
  using (auth.uid() = user_id);

create policy "Users can insert their own credentials"
  on public.credentials for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own credentials"
  on public.credentials for update
  using (auth.uid() = user_id);

create policy "Users can delete their own credentials"
  on public.credentials for delete
  using (auth.uid() = user_id);

-- Create sharing_logs table for audit trail
create table public.sharing_logs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  credential_id uuid references public.credentials(id) on delete cascade not null,
  shared_with text not null,
  shared_at timestamp with time zone default timezone('utc'::text, now()) not null,
  fields_shared jsonb default '[]'::jsonb
);

-- Enable RLS on sharing_logs
alter table public.sharing_logs enable row level security;

-- Sharing logs policies
create policy "Users can view their own sharing logs"
  on public.sharing_logs for select
  using (auth.uid() = user_id);

create policy "Users can insert their own sharing logs"
  on public.sharing_logs for insert
  with check (auth.uid() = user_id);

-- Create function to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, did, email)
  values (
    new.id,
    'did:identity:' || substr(md5(random()::text), 1, 16),
    new.email
  );
  return new;
end;
$$;

-- Trigger to auto-create profile
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Create updated_at trigger function
create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

-- Add updated_at triggers
create trigger update_profiles_updated_at before update on public.profiles
  for each row execute procedure public.update_updated_at_column();

create trigger update_credentials_updated_at before update on public.credentials
  for each row execute procedure public.update_updated_at_column();