-- Functions and Triggers

-- Automatically create a profile for every new auth user
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    new.email,
    'receptionist'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- Patient code generation: NP-2025-0001
create or replace function public.set_patient_code()
returns trigger
language plpgsql
as $$
begin
  if new.patient_code is null or new.patient_code = '' then
    new.patient_code := 'NP-' || to_char(now(), 'YYYY') || '-' ||
      lpad(nextval('public.patient_code_seq')::text, 4, '0');
  end if;
  return new;
end;
$$;

create trigger trg_patient_code
before insert on public.patients
for each row execute function public.set_patient_code();

-- Invoice number generation: INV-2025-00001
create or replace function public.set_invoice_number()
returns trigger
language plpgsql
as $$
begin
  if new.invoice_number is null or new.invoice_number = '' then
    new.invoice_number := 'INV-' || to_char(now(), 'YYYY') || '-' ||
      lpad(nextval('public.invoice_number_seq')::text, 5, '0');
  end if;
  return new;
end;
$$;

create trigger trg_invoice_number
before insert on public.invoices
for each row execute function public.set_invoice_number();

-- Generic updated_at
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_patients_updated before update on public.patients
for each row execute function public.touch_updated_at();
create trigger trg_appointments_updated before update on public.appointments
for each row execute function public.touch_updated_at();
create trigger trg_treatments_updated before update on public.treatments
for each row execute function public.touch_updated_at();
create trigger trg_profiles_updated before update on public.profiles
for each row execute function public.touch_updated_at();

-- Audit logging (security definer bypasses RLS on audit_logs)
create or replace function public.audit_trigger()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.audit_logs (user_id, action, table_name, record_id, old_data, new_data)
  values (
    auth.uid(),
    TG_OP,
    TG_TABLE_NAME,
    coalesce(new.id::text, old.id::text),
    case when TG_OP in ('UPDATE','DELETE') then to_jsonb(old) else null end,
    case when TG_OP in ('INSERT','UPDATE') then to_jsonb(new) else null end
  );
  return coalesce(new, old);
end;
$$;

create trigger trg_audit_patients
after insert or update or delete on public.patients
for each row execute function public.audit_trigger();

create trigger trg_audit_appointments
after insert or update or delete on public.appointments
for each row execute function public.audit_trigger();

create trigger trg_audit_treatments
after insert or update or delete on public.treatments
for each row execute function public.audit_trigger();

create trigger trg_audit_invoices
after insert or update or delete on public.invoices
for each row execute function public.audit_trigger();

create trigger trg_audit_payments
after insert or update or delete on public.payments
for each row execute function public.audit_trigger();

-- Enqueue an SMS reminder 24 hours before an appointment
create or replace function public.enqueue_appointment_reminder()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notification_queue
    (patient_id, appointment_id, channel, recipient, template, send_at, body)
  select
    new.patient_id,
    new.id,
    'sms',
    p.phone,
    'appointment_reminder',
    new.start_time - interval '24 hours',
    'Reminder: your appointment at Nexus Physiotherapy is on ' ||
      to_char(new.start_time, 'DD Mon YYYY HH24:MI')
  from public.patients p
  where p.id = new.patient_id and p.phone is not null;

  return new;
end;
$$;

create trigger trg_appointment_reminder
after insert on public.appointments
for each row execute function public.enqueue_appointment_reminder();

-- Recalculate invoice status after payment
create or replace function public.recalc_invoice_after_payment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total numeric(12,2);
  v_paid numeric(12,2);
begin
  select total, coalesce(sum(p.amount), 0)
    into v_total, v_paid
  from public.invoices i
  left join public.payments p on p.invoice_id = i.id
  where i.id = new.invoice_id
  group by i.total;

  update public.invoices
  set amount_paid = v_paid,
      status = case
        when v_paid >= v_total then 'paid'::public.invoice_status
        when v_paid > 0 then 'partially_paid'::public.invoice_status
        else status
      end
  where id = new.invoice_id;

  return new;
end;
$$;

create trigger trg_recalc_invoice
after insert on public.payments
for each row execute function public.recalc_invoice_after_payment();
