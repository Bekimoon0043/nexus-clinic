import { useEffect, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { supabase } from '../../lib/supabase';

export function AppointmentCalendar() {
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    supabase
      .from('appointments')
      .select(`
        id, start_time, end_time, status,
        patients ( first_name, last_name ),
        staff ( profiles ( full_name ) )
      `)
      .order('start_time')
      .then(({ data, error }) => {
        if (error) { console.error(error.message); return; }
        setEvents((data ?? []).map((a: any) => ({
          id: a.id,
          title: `${a.patients?.first_name ?? ''} ${a.patients?.last_name ?? ''}`,
          start: a.start_time,
          end: a.end_time,
          extendedProps: {
            therapist: a.staff?.profiles?.full_name ?? 'Unassigned',
            status: a.status,
          },
          backgroundColor:
            a.status === 'completed' ? '#16a34a'
            : a.status === 'cancelled' ? '#dc2626'
            : a.status === 'no_show' ? '#d97706'
            : '#2563eb',
        })));
      });
  }, []);

  return (
    <div className="p-6">
      <h1 className="mb-4 text-2xl font-semibold text-slate-900">Appointments</h1>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          events={events}
          slotMinTime="07:00:00"
          slotMaxTime="20:00:00"
          allDaySlot={false}
          height="auto"
          eventClick={(info) => {
            alert(`${info.event.title}\nTherapist: ${info.event.extendedProps.therapist}\nStatus: ${info.event.extendedProps.status}`);
          }}
        />
      </div>
    </div>
  );
}
