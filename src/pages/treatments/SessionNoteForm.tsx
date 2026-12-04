import { useState } from 'react';
import { supabase } from '../../lib/supabase';

interface Props {
  treatmentId: string;
  appointmentId?: string;
  therapistId: string;
  onSaved?: () => void;
}

export function SessionNoteForm({ treatmentId, appointmentId, therapistId, onSaved }: Props) {
  const [form, setForm] = useState({
    subjective: '',
    objective: '',
    assessment: '',
    plan: '',
    duration_minutes: 45,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    const { error } = await supabase.from('treatment_sessions').insert({
      treatment_id: treatmentId,
      appointment_id: appointmentId ?? null,
      therapist_id: therapistId,
      subjective: form.subjective,
      objective: form.objective,
      assessment: form.assessment,
      plan: form.plan,
      duration_minutes: Number(form.duration_minutes),
    });

    setSaving(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage('Session note saved.');
    setForm({ subjective: '', objective: '', assessment: '', plan: '', duration_minutes: 45 });
    onSaved?.();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-semibold text-slate-900">SOAP Session Note</h2>

      {(['subjective', 'objective', 'assessment', 'plan'] as const).map(field => (
        <div key={field}>
          <label htmlFor={field} className="mb-1 block text-sm font-medium capitalize text-slate-700">
            {field}
          </label>
          <textarea
            id={field}
            rows={3}
            value={form[field]}
            onChange={e => setForm({ ...form, [field]: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            placeholder={
              field === 'subjective' ? 'Patient-reported symptoms, pain, function…'
              : field === 'objective' ? 'Observations, outcome measures, tests…'
              : field === 'assessment' ? 'Clinical impression and progress…'
              : 'Next steps, exercise progression, follow-up…'
            }
          />
        </div>
      ))}

      <div className="w-40">
        <label htmlFor="duration" className="mb-1 block text-sm font-medium text-slate-700">
          Duration (minutes)
        </label>
        <input
          id="duration"
          type="number"
          min={1}
          value={form.duration_minutes}
          onChange={e => setForm({ ...form, duration_minutes: Number(e.target.value) })}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      {message && (
        <p className={`text-sm ${message.includes('saved') ? 'text-green-700' : 'text-red-700'}`}>
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
      >
        {saving ? 'Saving…' : 'Save note'}
      </button>
    </form>
  );
}
