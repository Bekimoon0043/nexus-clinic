import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

export function PatientDetail() {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    supabase.from('patients').select('*').eq('id', id).single()
      .then(({ data, error }) => {
        if (error) console.error(error.message);
        setPatient(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="p-6 text-slate-500">Loading…</div>;
  if (!patient) return <div className="p-6 text-slate-500">Patient not found.</div>;

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link to="/patients" className="text-sm text-blue-600 hover:underline">← Patients</Link>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            {patient.first_name} {patient.last_name}
          </h1>
          <p className="text-sm text-slate-500 font-mono">{patient.patient_code}</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Demographics</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Date of birth</dt><dd>{patient.date_of_birth}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Gender</dt><dd>{patient.gender || '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Phone</dt><dd>{patient.phone}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Email</dt><dd>{patient.email || '—'}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Address</dt><dd className="text-right">{patient.address || '—'}</dd></div>
          </dl>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Clinical</h2>
          <dl className="space-y-2 text-sm">
            <div><dt className="text-slate-500">Medical history</dt><dd className="mt-1">{patient.medical_history || '—'}</dd></div>
            <div><dt className="text-slate-500">Allergies</dt><dd className="mt-1">{patient.allergies || '—'}</dd></div>
            <div><dt className="text-slate-500">Current medications</dt><dd className="mt-1">{patient.current_medications || '—'}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}
