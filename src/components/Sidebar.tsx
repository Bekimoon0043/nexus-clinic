import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, CalendarDays, Activity, Receipt,
  Package, BarChart3, MessageSquare, Settings, LogOut
} from 'lucide-react';
import { useAuth, type Role } from '../contexts/AuthContext';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: Role[];
}

const items: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'physiotherapist', 'receptionist'] },
  { to: '/patients', label: 'Patients', icon: Users, roles: ['admin', 'physiotherapist', 'receptionist'] },
  { to: '/appointments', label: 'Appointments', icon: CalendarDays, roles: ['admin', 'physiotherapist', 'receptionist'] },
  { to: '/treatments', label: 'Treatments', icon: Activity, roles: ['admin', 'physiotherapist'] },
  { to: '/billing', label: 'Billing', icon: Receipt, roles: ['admin', 'receptionist'] },
  { to: '/inventory', label: 'Inventory', icon: Package, roles: ['admin', 'receptionist'] },
  { to: '/reports', label: 'Reports', icon: BarChart3, roles: ['admin'] },
  { to: '/messages', label: 'Messages', icon: MessageSquare, roles: ['admin', 'physiotherapist', 'receptionist'] },
  { to: '/settings', label: 'Settings', icon: Settings, roles: ['admin'] },
];

export function Sidebar() {
  const { profile, signOut } = useAuth();
  const visible = items.filter(i => profile && i.roles.includes(profile.role));

  return (
    <aside className="flex w-64 flex-col border-r border-slate-200 bg-white">
      <div className="border-b border-slate-200 px-5 py-5">
        <div className="text-lg font-semibold text-blue-700">Nexus Physiotherapy</div>
        <div className="text-xs text-slate-500">Stroke Rehabilitation Clinic</div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Main navigation">
        {visible.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`
            }
          >
            <Icon className="h-4 w-4" aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <div className="mb-2 px-3 text-xs text-slate-500">
          {profile?.full_name} · {profile?.role}
        </div>
        <button
          onClick={signOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-red-50 hover:text-red-700"
        >
          <LogOut className="h-4 w-4" aria-hidden /> Sign out
        </button>
      </div>
    </aside>
  );
}
