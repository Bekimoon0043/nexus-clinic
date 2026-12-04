import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { SessionNoteForm } from './SessionNoteForm';

export function TreatmentDetail() {
  const { id } = useParams<{ id: string }>();
  const [treatment, setTreatment] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      supabase.from('treatments').select(`*, patients ( first_name, last_name, patient_code ), staff ( profiles ( full_name ) )`).eq('id', id).single(),
      supabase.from('treatment_sessions').select('*').eq('treatment_id', id).order('session_date', { ascending: false }),
    ]).then(([t, s]) => {
      setTreatment(t.data);
      setSessions(s.data ?? []);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <div className="p-6 text-slate-500">Loading…</div>;
  if (!treatment) return <div className="p-6 text-slate-500">Treatment not found.</div>;

  return (
    <div className="p-6">
      <Link to="/treatments" className="text-sm text-blue-600 hover:underline">← Treatments</Link>
      <h1 className="mt-1 text-2xl font-semibold text-slate-900">{treatment.diagnosis}</h1>
      <p className="text-sm text-slate-500">
        {treatment.patients?.first_name} {treatment.patients?.last_name} · {treatment.patients?.patient_code}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-lg font-semibold">Plan</h2>
          <p className="text-sm text-slate-600 whitespace-pre-wrap">{treatment.plan_description || 'No description.'}</p>
          <p className="mt-3 text-sm"><span className="text-slate-500">Goals:</span> {treatment.goals || '—'}</p>
        </div>

        <div>
          <SessionNoteForm
            treatmentId={treatment.id}
            therapistId={treatment.therapist_id}
            onSaved={() => {
              supabase.from('treatment_sessions').select('*').eq('treatment_id', id!).order('session_date', { ascending: false })
                .then(({ data }) => setSessions(data ?? []));
            }}
          />
        </div>
      </div>

      <div className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">Session Notes</h2>
        <div className="space-y-3">
          {sessions.length === 0 ? (
            <p className="text-sm text-slate-400">No sessions recorded yet.</p>
          ) : sessions.map(s => (
            <div key={s.id} className="rounded-lg border border-slate-200 bg-white p-4 text-sm">
              <div className="mb-2 text-xs text-slate-400">{new Date(s.session_date).toLocaleString()} · {s.duration_minutes} min</div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div><strong>S:</strong> {s.subjective}</div>
                <div><strong>O:</strong> {s.objective}</div>
                <div><strong>A:</strong> {s.assessment}</div>
                <div><strong>P:</strong> {s.plan}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
