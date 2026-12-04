-- Row Level Security Policies

-- Helper functions (security definer avoids recursive RLS)
create or replace function public.current_role()
returns public.staff_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles
  where id = auth.uid() and is_active = true
$$;

create or replace function public.current_staff_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.staff where profile_id = auth.uid()
$$;

-- Enable RLS on every table
alter table public.profiles enable row level security;
alter table public.staff enable row level security;
alter table public.patients enable row level security;
alter table public.appointments enable row level security;
alter table public.treatments enable row level security;
alter table public.treatment_sessions enable row level security;
alter table public.outcome_measures enable row level security;
alter table public.exercises enable row level security;
alter table public.exercise_prescriptions enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.payments enable row level security;
alter table public.suppliers enable row level security;
alter table public.inventory_items enable row level security;
alter table public.stock_transactions enable row level security;
alter table public.messages enable row level security;
alter table public.communication_logs enable row level security;
alter table public.notification_queue enable row level security;
alter table public.waitlist enable row level security;
alter table public.audit_logs enable row level security;

-- PROFILES
create policy "profiles_select_own_or_admin"
on public.profiles for select to authenticated
using (id = auth.uid() or public.current_role() = 'admin');

create policy "profiles_update_own"
on public.profiles for update to authenticated
using (id = auth.uid())
with check (id = auth.uid() and role = public.current_role()); -- cannot self-escalate role

create policy "profiles_admin_manage"
on public.profiles for all to authenticated
using (public.current_role() = 'admin')
with check (public.current_role() = 'admin');

-- STAFF
create policy "staff_select_all_authenticated"
on public.staff for select to authenticated
using (public.current_role() in ('admin','physiotherapist','receptionist'));

create policy "staff_admin_manage"
on public.staff for all to authenticated
using (public.current_role() = 'admin')
with check (public.current_role() = 'admin');

-- PATIENTS
create policy "patients_select"
on public.patients for select to authenticated
using (public.current_role() in ('admin','physiotherapist','receptionist'));

create policy "patients_insert"
on public.patients for insert to authenticated
with check (public.current_role() in ('admin','receptionist'));

create policy "patients_update"
on public.patients for update to authenticated
using (public.current_role() in ('admin','receptionist','physiotherapist'))
with check (public.current_role() in ('admin','receptionist','physiotherapist'));

create policy "patients_delete_admin_only"
on public.patients for delete to authenticated
using (public.current_role() = 'admin');

-- APPOINTMENTS
create policy "appointments_select"
on public.appointments for select to authenticated
using (public.current_role() in ('admin','physiotherapist','receptionist'));

create policy "appointments_insert"
on public.appointments for insert to authenticated
with check (public.current_role() in ('admin','receptionist'));

create policy "appointments_update"
on public.appointments for update to authenticated
using (
  public.current_role() in ('admin','receptionist')
  or (public.current_role() = 'physiotherapist' and therapist_id = public.current_staff_id())
);

-- TREATMENTS
create policy "treatments_select"
on public.treatments for select to authenticated
using (
  public.current_role() = 'admin'
  or public.current_role() = 'receptionist'
  or (public.current_role() = 'physiotherapist' and therapist_id = public.current_staff_id())
);

create policy "treatments_manage_physio_or_admin"
on public.treatments for all to authenticated
using (
  public.current_role() = 'admin'
  or (public.current_role() = 'physiotherapist' and therapist_id = public.current_staff_id())
)
with check (
  public.current_role() = 'admin'
  or (public.current_role() = 'physiotherapist' and therapist_id = public.current_staff_id())
);

-- TREATMENT SESSIONS: receptionists must NOT see SOAP notes
create policy "sessions_select"
on public.treatment_sessions for select to authenticated
using (
  public.current_role() = 'admin'
  or (public.current_role() = 'physiotherapist' and therapist_id = public.current_staff_id())
);

create policy "sessions_insert"
on public.treatment_sessions for insert to authenticated
with check (
  public.current_role() = 'admin'
  or (public.current_role() = 'physiotherapist' and therapist_id = public.current_staff_id())
);

create policy "sessions_update"
on public.treatment_sessions for update to authenticated
using (
  public.current_role() = 'admin'
  or (public.current_role() = 'physiotherapist' and therapist_id = public.current_staff_id())
);

-- OUTCOME MEASURES
create policy "outcomes_select"
on public.outcome_measures for select to authenticated
using (
  public.current_role() = 'admin'
  or (public.current_role() = 'physiotherapist' and recorded_by = auth.uid())
);

create policy "outcomes_insert"
on public.outcome_measures for insert to authenticated
with check (public.current_role() in ('admin','physiotherapist'));

-- EXERCISES
create policy "exercises_select"
on public.exercises for select to authenticated
using (public.current_role() in ('admin','physiotherapist'));

create policy "exercises_manage"
on public.exercises for all to authenticated
using (public.current_role() in ('admin','physiotherapist'))
with check (public.current_role() in ('admin','physiotherapist'));

-- EXERCISE PRESCRIPTIONS
create policy "prescriptions_select"
on public.exercise_prescriptions for select to authenticated
using (
  public.current_role() = 'admin'
  or (public.current_role() = 'physiotherapist' and treatment_id in (
    select id from public.treatments where therapist_id = public.current_staff_id()
  ))
);

create policy "prescriptions_manage"
on public.exercise_prescriptions for all to authenticated
using (
  public.current_role() = 'admin'
  or (public.current_role() = 'physiotherapist' and treatment_id in (
    select id from public.treatments where therapist_id = public.current_staff_id()
  ))
)
with check (
  public.current_role() = 'admin'
  or (public.current_role() = 'physiotherapist' and treatment_id in (
    select id from public.treatments where therapist_id = public.current_staff_id()
  ))
);

-- BILLING: admin + receptionist only
create policy "invoices_select"
on public.invoices for select to authenticated
using (public.current_role() in ('admin','receptionist'));

create policy "invoices_manage"
on public.invoices for all to authenticated
using (public.current_role() in ('admin','receptionist'))
with check (public.current_role() in ('admin','receptionist'));

create policy "invoice_items_select"
on public.invoice_items for select to authenticated
using (public.current_role() in ('admin','receptionist'));

create policy "invoice_items_manage"
on public.invoice_items for all to authenticated
using (public.current_role() in ('admin','receptionist'))
with check (public.current_role() in ('admin','receptionist'));

create policy "payments_select"
on public.payments for select to authenticated
using (public.current_role() in ('admin','receptionist'));

create policy "payments_manage"
on public.payments for all to authenticated
using (public.current_role() in ('admin','receptionist'))
with check (public.current_role() in ('admin','receptionist'));

-- INVENTORY
create policy "inventory_select"
on public.inventory_items for select to authenticated
using (public.current_role() in ('admin','receptionist','physiotherapist'));

create policy "inventory_manage"
on public.inventory_items for all to authenticated
using (public.current_role() in ('admin','receptionist'))
with check (public.current_role() in ('admin','receptionist'));

create policy "suppliers_select"
on public.suppliers for select to authenticated
using (public.current_role() in ('admin','receptionist'));

create policy "suppliers_manage"
on public.suppliers for all to authenticated
using (public.current_role() in ('admin','receptionist'))
with check (public.current_role() in ('admin','receptionist'));

create policy "stock_transactions_select"
on public.stock_transactions for select to authenticated
using (public.current_role() in ('admin','receptionist'));

create policy "stock_transactions_insert"
on public.stock_transactions for insert to authenticated
with check (public.current_role() in ('admin','receptionist'));

-- MESSAGES: only sender or recipient
create policy "messages_select_own"
on public.messages for select to authenticated
using (sender_id = auth.uid() or recipient_id = auth.uid());

create policy "messages_insert"
on public.messages for insert to authenticated
with check (sender_id = auth.uid());

create policy "messages_update_read"
on public.messages for update to authenticated
using (recipient_id = auth.uid())
with check (recipient_id = auth.uid());

-- COMMUNICATION LOGS
create policy "comm_logs_select"
on public.communication_logs for select to authenticated
using (public.current_role() in ('admin','receptionist','physiotherapist'));

create policy "comm_logs_insert"
on public.communication_logs for insert to authenticated
with check (public.current_role() in ('admin','receptionist','physiotherapist'));

-- NOTIFICATION QUEUE
create policy "notif_select"
on public.notification_queue for select to authenticated
using (public.current_role() in ('admin','receptionist'));

create policy "notif_manage"
on public.notification_queue for all to authenticated
using (public.current_role() = 'admin')
with check (public.current_role() = 'admin');

-- WAITLIST
create policy "waitlist_select"
on public.waitlist for select to authenticated
using (public.current_role() in ('admin','receptionist','physiotherapist'));

create policy "waitlist_manage"
on public.waitlist for all to authenticated
using (public.current_role() in ('admin','receptionist'))
with check (public.current_role() in ('admin','receptionist'));

-- AUDIT LOGS: insert only via trigger; admins can read
create policy "audit_select_admin"
on public.audit_logs for select to authenticated
using (public.current_role() = 'admin');

create policy "audit_no_direct_insert"
on public.audit_logs for insert to authenticated
with check (false);

create policy "audit_no_update"
on public.audit_logs for update to authenticated
using (false);

create policy "audit_no_delete"
on public.audit_logs for delete to authenticated
using (false);
