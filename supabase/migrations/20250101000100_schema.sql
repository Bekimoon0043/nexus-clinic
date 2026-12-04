-- Enums and Core Tables

create type public.staff_role as enum ('admin', 'physiotherapist', 'receptionist');
create type public.appointment_status as enum ('scheduled', 'confirmed', 'completed', 'cancelled', 'no_show');
create type public.invoice_status as enum ('draft', 'issued', 'partially_paid', 'paid', 'overdue', 'cancelled');
create type public.payment_method as enum ('cash', 'card', 'bank_transfer', 'insurance');

-- PROFILES: one row per auth user, role is authoritative for RLS
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  role public.staff_role not null default 'receptionist',
  phone text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- STAFF: clinical/administrative staff details, linked to profile
create table public.staff (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete cascade,
  staff_number text unique not null,
  specialization text,
  license_number text,
  bio text,
  consultation_fee numeric(10,2) default 0,
  is_available boolean not null default true,
  created_at timestamptz not null default now()
);

-- PATIENTS
create sequence public.patient_code_seq;

create table public.patients (
  id uuid primary key default gen_random_uuid(),
  patient_code text unique not null,
  first_name text not null,
  last_name text not null,
  date_of_birth date not null,
  gender text,
  phone text not null,
  email text,
  address text,
  national_id text,
  occupation text,
  emergency_contact_name text,
  emergency_contact_phone text,
  emergency_contact_relationship text,
  medical_history text,
  allergies text,
  current_medications text,
  referring_physician text,
  insurance_provider text,
  insurance_policy_number text,
  is_active boolean not null default true,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- APPOINTMENTS
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  therapist_id uuid references public.staff(id) on delete set null,
  appointment_type text not null default 'physiotherapy',
  start_time timestamptz not null,
  end_time timestamptz not null,
  status public.appointment_status not null default 'scheduled',
  notes text,
  cancellation_reason text,
  recurrence_group_id uuid,
  reminder_sent_at timestamptz,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- TREATMENT PLANS
create table public.treatments (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  therapist_id uuid references public.staff(id),
  diagnosis text not null,
  icd10_code text,
  goals text,
  plan_description text,
  start_date date not null default current_date,
  target_end_date date,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- TREATMENT SESSIONS (SOAP notes)
create table public.treatment_sessions (
  id uuid primary key default gen_random_uuid(),
  treatment_id uuid not null references public.treatments(id) on delete cascade,
  appointment_id uuid references public.appointments(id) on delete set null,
  session_date timestamptz not null default now(),
  duration_minutes integer,
  subjective text,
  objective text,
  assessment text,
  plan text,
  therapist_id uuid references public.staff(id),
  created_at timestamptz not null default now()
);

-- OUTCOME MEASURES (FIM, BBS, TUG, 10MWT, MAS)
create table public.outcome_measures (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  session_id uuid references public.treatment_sessions(id) on delete set null,
  measure_type text not null,
  score numeric,
  max_score numeric,
  sub_scores jsonb default '{}',
  recorded_at timestamptz not null default now(),
  recorded_by uuid references public.profiles(id)
);

-- EXERCISE LIBRARY & PRESCRIPTIONS
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  body_region text,
  media_url text,
  media_type text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.exercise_prescriptions (
  id uuid primary key default gen_random_uuid(),
  treatment_id uuid not null references public.treatments(id) on delete cascade,
  exercise_id uuid not null references public.exercises(id),
  sets integer,
  reps integer,
  hold_seconds integer,
  frequency text,
  instructions text,
  created_at timestamptz not null default now()
);

-- BILLING
create sequence public.invoice_number_seq;

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text unique not null,
  patient_id uuid not null references public.patients(id),
  issue_date date not null default current_date,
  due_date date,
  subtotal numeric(12,2) not null default 0,
  tax numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  amount_paid numeric(12,2) not null default 0,
  status public.invoice_status not null default 'draft',
  notes text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  description text not null,
  quantity numeric(10,2) not null default 1,
  unit_price numeric(12,2) not null,
  line_total numeric(12,2) generated always as (quantity * unit_price) stored
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  amount numeric(12,2) not null,
  method public.payment_method not null,
  reference text,
  paid_at timestamptz not null default now(),
  received_by uuid references public.profiles(id)
);

-- INVENTORY
create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_name text,
  phone text,
  email text,
  address text
);

create table public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  sku text unique,
  quantity integer not null default 0,
  reorder_level integer not null default 5,
  unit_price numeric(12,2) default 0,
  supplier_id uuid references public.suppliers(id),
  is_active boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.stock_transactions (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.inventory_items(id) on delete cascade,
  transaction_type text not null check (transaction_type in ('in','out','adjustment')),
  quantity integer not null,
  notes text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- COMMUNICATION
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id),
  recipient_id uuid not null references public.profiles(id),
  patient_id uuid references public.patients(id),
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.communication_logs (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id),
  channel text not null,
  direction text not null,
  subject text,
  summary text,
  sent_at timestamptz not null default now(),
  created_by uuid references public.profiles(id)
);

create table public.notification_queue (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid references public.patients(id),
  appointment_id uuid references public.appointments(id),
  channel text not null,
  recipient text not null,
  template text,
  variables jsonb default '{}',
  body text,
  send_at timestamptz not null,
  status text not null default 'pending',
  sent_at timestamptz,
  error text,
  created_at timestamptz not null default now()
);

create table public.waitlist (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.patients(id),
  preferred_therapist_id uuid references public.staff(id),
  preferred_date date,
  reason text,
  status text not null default 'waiting',
  created_at timestamptz not null default now()
);

-- AUDIT LOGS (insert-only from trigger)
create table public.audit_logs (
  id bigint generated always as identity primary key,
  user_id uuid,
  action text not null,
  table_name text not null,
  record_id text,
  old_data jsonb,
  new_data jsonb,
  ip_address text,
  created_at timestamptz not null default now()
);
