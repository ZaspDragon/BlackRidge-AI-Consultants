create extension if not exists "pgcrypto";

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid unique not null references auth.users (id) on delete cascade,
  name text not null,
  industry text not null default 'Other',
  notes text not null default '',
  selected_tools jsonb not null default '[]'::jsonb,
  scheduling_settings jsonb not null default '{}'::jsonb,
  voice_settings jsonb not null default '{}'::jsonb,
  response_settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  business_id uuid not null references public.businesses (id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  lead_name text not null,
  lead_phone text not null,
  lead_email text not null default '',
  service_interest text not null default '',
  source text not null default '',
  pain_point text not null default '',
  stage text not null default 'New Lead',
  last_touch text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  customer_name text not null,
  customer_phone text not null default '',
  customer_email text not null default '',
  service_type text not null default '',
  booking_date date,
  booking_time text not null default '',
  notes text not null default '',
  status text not null default 'Requested',
  routed_to text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  employee_name text not null,
  role text not null default '',
  location text not null default '',
  status text not null default 'On Shift',
  current_task text not null default '',
  priority text not null default 'Normal',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.kpis (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  label text not null,
  actual numeric not null default 0,
  goal numeric not null default 0,
  unit text not null default '',
  trend text not null default '',
  period text not null default 'Today',
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  customer_name text not null,
  channel text not null default '',
  subject text not null default '',
  body text not null default '',
  status text not null default 'New',
  ai_reply text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  doc_type text not null,
  client_name text not null,
  service text not null,
  price text not null default '',
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  description text not null default '',
  price_monthly numeric not null default 0,
  setup_fee numeric not null default 0,
  square_plan_id text not null default '',
  square_variation_id text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  plan_id uuid references public.plans (id) on delete set null,
  status text not null default 'inactive',
  billing_provider text not null default 'square',
  square_customer_id text not null default '',
  square_subscription_id text not null default '',
  square_checkout_id text not null default '',
  started_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  subscription_id uuid references public.subscriptions (id) on delete set null,
  payment_type text not null default 'subscription',
  amount numeric not null default 0,
  currency text not null default 'USD',
  status text not null default 'pending',
  square_payment_id text not null default '',
  square_order_id text not null default '',
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists businesses_set_updated_at on public.businesses;
create trigger businesses_set_updated_at
before update on public.businesses
for each row execute procedure public.set_updated_at();

drop trigger if exists employees_set_updated_at on public.employees;
create trigger employees_set_updated_at
before update on public.employees
for each row execute procedure public.set_updated_at();

drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at
before update on public.subscriptions
for each row execute procedure public.set_updated_at();

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  next_business_id uuid;
begin
  insert into public.businesses (
    owner_user_id,
    name,
    industry,
    scheduling_settings,
    voice_settings,
    response_settings
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'business_name', 'New Business'),
    coalesce(new.raw_user_meta_data ->> 'industry', 'Other'),
    jsonb_build_object(
      'managerName', coalesce(new.raw_user_meta_data ->> 'full_name', ''),
      'managerPhone', '',
      'managerEmail', new.email,
      'businessHours', jsonb_build_object(
        'monday', jsonb_build_object('enabled', true, 'start', '09:00', 'end', '17:00'),
        'tuesday', jsonb_build_object('enabled', true, 'start', '09:00', 'end', '17:00'),
        'wednesday', jsonb_build_object('enabled', true, 'start', '09:00', 'end', '17:00'),
        'thursday', jsonb_build_object('enabled', true, 'start', '09:00', 'end', '17:00'),
        'friday', jsonb_build_object('enabled', true, 'start', '09:00', 'end', '17:00'),
        'saturday', jsonb_build_object('enabled', false, 'start', '10:00', 'end', '14:00'),
        'sunday', jsonb_build_object('enabled', false, 'start', '10:00', 'end', '14:00')
      ),
      'appointmentLength', 30,
      'routingMode', 'manager_phone',
      'missedCallText', 'Thanks for reaching out. We missed your call, but you can book a time here and we''ll get back to you quickly.'
    ),
    jsonb_build_object(
      'businessName', coalesce(new.raw_user_meta_data ->> 'business_name', 'New Business'),
      'voiceStyle', 'Professional and friendly',
      'brandVoiceNotes', 'Warm, direct, helpful, and not pushy.',
      'managerPhone', '',
      'callbackWindow', 'within_15_min',
      'followupTone', 'helpful',
      'openingLine', format('Hi, this is %s following up on your recent inquiry.', coalesce(new.raw_user_meta_data ->> 'business_name', 'New Business')),
      'followupGoal', 'Book an appointment or callback.',
      'voicemailScript', format('Hi, this is %s. We saw your request and wanted to follow up. Reply to this message or book a time with us and we''ll take care of you.', coalesce(new.raw_user_meta_data ->> 'business_name', 'New Business'))
    ),
    jsonb_build_object(
      'assistantName', 'ClientLift Reply Bot',
      'businessTone', 'Helpful and fast',
      'fallbackEmail', new.email,
      'fallbackPhone', '',
      'autoReplyEnabled', true,
      'afterHoursReply', 'Thanks for reaching out. We got your message and will reply as soon as possible.'
    )
  )
  returning id into next_business_id;

  insert into public.users (id, business_id, full_name, email)
  values (
    new.id,
    next_business_id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_auth_user();

alter table public.businesses enable row level security;
alter table public.users enable row level security;
alter table public.leads enable row level security;
alter table public.bookings enable row level security;
alter table public.employees enable row level security;
alter table public.kpis enable row level security;
alter table public.messages enable row level security;
alter table public.documents enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;

create or replace function public.owns_business(target_business_id uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.businesses
    where id = target_business_id and owner_user_id = auth.uid()
  );
$$;

drop policy if exists "business owner read business" on public.businesses;
create policy "business owner read business"
on public.businesses for select
using (owner_user_id = auth.uid());

drop policy if exists "business owner update business" on public.businesses;
create policy "business owner update business"
on public.businesses for update
using (owner_user_id = auth.uid())
with check (owner_user_id = auth.uid());

drop policy if exists "user reads self" on public.users;
create policy "user reads self"
on public.users for select
using (id = auth.uid());

drop policy if exists "lead owner all" on public.leads;
create policy "lead owner all"
on public.leads for all
using (public.owns_business(business_id))
with check (public.owns_business(business_id));

drop policy if exists "booking owner all" on public.bookings;
create policy "booking owner all"
on public.bookings for all
using (public.owns_business(business_id))
with check (public.owns_business(business_id));

drop policy if exists "employee owner all" on public.employees;
create policy "employee owner all"
on public.employees for all
using (public.owns_business(business_id))
with check (public.owns_business(business_id));

drop policy if exists "kpi owner all" on public.kpis;
create policy "kpi owner all"
on public.kpis for all
using (public.owns_business(business_id))
with check (public.owns_business(business_id));

drop policy if exists "message owner all" on public.messages;
create policy "message owner all"
on public.messages for all
using (public.owns_business(business_id))
with check (public.owns_business(business_id));

drop policy if exists "document owner all" on public.documents;
create policy "document owner all"
on public.documents for all
using (public.owns_business(business_id))
with check (public.owns_business(business_id));

drop policy if exists "plans read all" on public.plans;
create policy "plans read all"
on public.plans for select
using (true);

drop policy if exists "subscription owner all" on public.subscriptions;
create policy "subscription owner all"
on public.subscriptions for all
using (public.owns_business(business_id))
with check (public.owns_business(business_id));

drop policy if exists "payment owner all" on public.payments;
create policy "payment owner all"
on public.payments for all
using (public.owns_business(business_id))
with check (public.owns_business(business_id));

insert into public.plans (code, name, description, price_monthly, setup_fee)
values
  ('starter', 'Starter', 'Portal access, one core automation, and monthly support.', 49, 149),
  ('pro', 'Pro', 'Up to three automation systems, reporting dashboard, and faster support.', 99, 299),
  ('automation', 'Automation', 'Multi-system automation, KPI tracking, and optimization support.', 199, 599),
  ('consultant-retainer', 'Consultant Retainer', 'Ongoing consultant fee after the initial upgrades to keep client tools live, maintained, and supported.', 200, 0)
on conflict (code) do update set
  name = excluded.name,
  description = excluded.description,
  price_monthly = excluded.price_monthly,
  setup_fee = excluded.setup_fee;
