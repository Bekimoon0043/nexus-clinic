import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';

export function TreatmentList() {
  const [treatments, setTreatments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('treatments')
      .select(`id, diagnosis, status, start_date, target_end_date, patients ( first_name, last_name, patient_code )`)
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data, error }) => {
        if (error) console.error(error.message);
        setTreatments(data ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-semibold text-slate-900">Treatment Plans</h1>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Diagnosis</th>
              <th className="px-4 py-3">Start</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-400">Loading…</td></tr>
            ) : treatments.length === 0 ? (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-400">No treatment plans yet.</td></tr>
            ) : treatments.map(t => (
              <tr key={t.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link to={`/treatments/${t.id}`} className="font-medium text-blue-700 hover:underline">
                    {t.patients?.first_name} {t.patients?.last_name}
                  </Link>
                  <div className="text-xs text-slate-400 font-mono">{t.patients?.patient_code}</div>
                </td>
                <td className="px-4 py-3">{t.diagnosis}</td>
                <td className="px-4 py-3">{t.start_date}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">{t.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
