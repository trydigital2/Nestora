-- Nestora initial schema
create extension if not exists "pgcrypto";

create type public.user_role as enum ('buyer', 'agent', 'admin');
create type public.listing_type as enum ('sale', 'rent');
create type public.property_type as enum ('apartment', 'house', 'villa', 'studio', 'condo', 'townhouse');
create type public.furnishing_type as enum ('furnished', 'semi-furnished', 'unfurnished');
create type public.property_status as enum ('pending', 'approved', 'rejected', 'active', 'inactive');
create type public.appointment_status as enum ('pending', 'confirmed', 'completed', 'cancelled', 'reschedule_requested');
create type public.inquiry_status as enum ('new', 'responded', 'closed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  phone text,
  avatar_url text,
  role public.user_role not null default 'buyer',
  location text,
  bio text,
  company text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  agent_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  listing_type public.listing_type not null,
  property_type public.property_type not null,
  price numeric(12,2) not null check (price >= 0),
  currency text not null default 'USD',
  address text not null,
  city text not null,
  state text not null,
  postal_code text,
  latitude double precision,
  longitude double precision,
  bedrooms int not null default 0,
  bathrooms int not null default 0,
  area_sqft int not null default 0,
  furnishing public.furnishing_type not null default 'unfurnished',
  amenities text[] not null default '{}',
  features text[] not null default '{}',
  status public.property_status not null default 'pending',
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  url text not null,
  storage_path text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, property_id)
);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  agent_id uuid not null references public.profiles(id) on delete cascade,
  message text not null,
  status public.inquiry_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  agent_id uuid not null references public.profiles(id) on delete cascade,
  scheduled_at timestamptz not null,
  note text,
  status public.appointment_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete set null,
  buyer_id uuid not null references public.profiles(id) on delete cascade,
  agent_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  type text not null default 'system',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.property_reports (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  details text,
  status text not null default 'open',
  created_at timestamptz not null default now()
);

create index properties_agent_id_idx on public.properties(agent_id);
create index properties_status_city_idx on public.properties(status, city);
create index properties_listing_type_idx on public.properties(listing_type);
create index favorites_user_id_idx on public.favorites(user_id);
create index inquiries_agent_id_idx on public.inquiries(agent_id);
create index appointments_agent_id_idx on public.appointments(agent_id);
create index messages_conversation_id_idx on public.messages(conversation_id);

alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.property_images enable row level security;
alter table public.favorites enable row level security;
alter table public.inquiries enable row level security;
alter table public.appointments enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.property_reports enable row level security;

-- profiles
create policy "profiles are viewable by authenticated users" on public.profiles for select to authenticated using (true);
create policy "users can insert own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "users can update own profile" on public.profiles for update to authenticated using (auth.uid() = id);

-- properties
create policy "public can view approved properties" on public.properties for select using (status = 'approved' or status = 'active');
create policy "agents can view own properties" on public.properties for select to authenticated using (agent_id = auth.uid());
create policy "agents can insert own properties" on public.properties for insert to authenticated with check (agent_id = auth.uid());
create policy "agents can update own properties" on public.properties for update to authenticated using (agent_id = auth.uid());
create policy "agents can delete own properties" on public.properties for delete to authenticated using (agent_id = auth.uid());
create policy "admins can manage properties" on public.properties for all to authenticated using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- property images
create policy "public can view property images" on public.property_images for select using (exists (select 1 from public.properties p where p.id = property_id and p.status in ('approved','active')));
create policy "agents manage own property images" on public.property_images for all to authenticated using (exists (select 1 from public.properties p where p.id = property_id and p.agent_id = auth.uid())) with check (exists (select 1 from public.properties p where p.id = property_id and p.agent_id = auth.uid()));

-- favorites
create policy "users manage own favorites" on public.favorites for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- inquiries
create policy "buyers view own inquiries" on public.inquiries for select to authenticated using (buyer_id = auth.uid());
create policy "agents view own inquiries" on public.inquiries for select to authenticated using (agent_id = auth.uid());
create policy "buyers create inquiries" on public.inquiries for insert to authenticated with check (buyer_id = auth.uid());
create policy "agents update own inquiries" on public.inquiries for update to authenticated using (agent_id = auth.uid());

-- appointments
create policy "buyers view own appointments" on public.appointments for select to authenticated using (buyer_id = auth.uid());
create policy "agents view own appointments" on public.appointments for select to authenticated using (agent_id = auth.uid());
create policy "buyers create appointments" on public.appointments for insert to authenticated with check (buyer_id = auth.uid());
create policy "participants update appointments" on public.appointments for update to authenticated using (buyer_id = auth.uid() or agent_id = auth.uid());

-- notifications
create policy "users view own notifications" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "users update own notifications" on public.notifications for update to authenticated using (user_id = auth.uid());

-- reports
create policy "users create reports" on public.property_reports for insert to authenticated with check (reporter_id = auth.uid());
create policy "admins view reports" on public.property_reports for select to authenticated using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
