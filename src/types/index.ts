export type Role = 'admin' | 'physiotherapist' | 'receptionist';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: Role;
  is_active: boolean;
  phone?: string;
  avatar_url?: string;
}

export interface Patient {
  id: string;
  patient_code: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender?: string;
  phone: string;
  email?: string;
  address?: string;
  is_active: boolean;
  created_at?: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  therapist_id?: string;
  appointment_type: string;
  start_time: string;
  end_time: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';
  notes?: string;
}

export interface Treatment {
  id: string;
  patient_id: string;
  therapist_id?: string;
  diagnosis: string;
  goals?: string;
  plan_description?: string;
  start_date: string;
  target_end_date?: string;
  status: string;
}
