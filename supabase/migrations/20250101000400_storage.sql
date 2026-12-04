-- Private Document Storage

insert into storage.buckets (id, name, public)
values ('patient-documents', 'patient-documents', false)
on conflict (id) do nothing;

create policy "patient_docs_read"
on storage.objects for select to authenticated
using (
  bucket_id = 'patient-documents'
  and public.current_role() in ('admin','physiotherapist','receptionist')
);

create policy "patient_docs_insert"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'patient-documents'
  and public.current_role() in ('admin','physiotherapist','receptionist')
);

create policy "patient_docs_delete"
on storage.objects for delete to authenticated
using (
  bucket_id = 'patient-documents'
  and public.current_role() = 'admin'
);
