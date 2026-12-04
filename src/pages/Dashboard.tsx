import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { StatCard } from '../components/StatCard';
import { Users, CalendarCheck, Receipt, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';

export function Dashboard() {
  const [stats, setStats] = useState({
    patients: 0,
    todayAppointments: 0,
    outstanding: 0,
    lowStock: 0,
  });

  useEffect(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    Promise.all([
      supabase.from('patients').select('*', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('appointments').select('*', { count: 'exact', head: true })
        .gte('start_time', `${today}T00:00:00`)
        .lt('start_time', `${today}T23:59:59`)
        .in('status', ['scheduled', 'confirmed']),
      supabase.from('invoices').select('total, amount_paid').in('status', ['issued', 'partially_paid', 'overdue']),
      supabase.from('inventory_items').select('quantity, reorder_level'),
    ]).then(([p, a, inv, stock]) => {
      const outstanding = (inv.data ?? []).reduce(
        (sum, i) => sum + Number(i.total) - Number(i.amount_paid), 0
      );
      const lowStock = (stock.data ?? []).filter(i => i.quantity <= i.reorder_level).length;
      setStats({
        patients: p.count ?? 0,
        todayAppointments: a.count ?? 0,
        outstanding,
        lowStock,
      });
    });
  }, []);

  return (
    <div className="p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">{format(new Date(), 'EEEE, dd MMMM yyyy')}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active patients" value={stats.patients} icon={Users} tone="blue" />
        <StatCard label="Today's appointments" value={stats.todayAppointments} icon={CalendarCheck} tone="green" />
        <StatCard label="Outstanding balance" value={`₦${stats.outstanding.toLocaleString()}`} icon={Receipt} tone="amber" />
        <StatCard label="Low-stock items" value={stats.lowStock} icon={AlertTriangle} tone="red" />
      </div>
    </div>
  );
}
