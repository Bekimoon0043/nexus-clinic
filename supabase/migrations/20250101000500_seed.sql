-- Seed Data and Initial Admin

-- Promote the initial admin profile (create the user first in Supabase Auth Dashboard)
update public.profiles
set full_name = 'System Administrator',
    role = 'admin'
where email = 'admin@nexusphysio.clinic';

-- Create staff record for the admin
insert into public.staff (profile_id, staff_number, specialization, license_number)
select id, 'STF-0001', 'Clinic Administration', 'ADMIN-001'
from public.profiles
where email = 'admin@nexusphysio.clinic'
on conflict (profile_id) do nothing;

-- Seed common stroke-rehabilitation exercises
insert into public.exercises (name, description, body_region, media_type)
values
  ('Sit-to-Stand', 'Functional transfer training from sitting to standing.', 'Lower limb', 'text'),
  ('Weight Shifting in Standing', 'Lateral and anterior-posterior weight shift for balance.', 'Balance', 'text'),
  ('Gait Training with Cueing', 'Task-specific gait training with auditory/visual cues.', 'Gait', 'text'),
  ('Upper Limb Reach', 'Supported reaching tasks for hemiparetic upper limb.', 'Upper limb', 'text')
on conflict do nothing;
