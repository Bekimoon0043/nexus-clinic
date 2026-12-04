import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Sidebar } from './components/Sidebar';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { PatientList } from './pages/patients/PatientList';
import { PatientForm } from './pages/patients/PatientForm';
import { PatientDetail } from './pages/patients/PatientDetail';
import { AppointmentCalendar } from './pages/appointments/AppointmentCalendar';
import { TreatmentList } from './pages/treatments/TreatmentList';
import { TreatmentDetail } from './pages/treatments/TreatmentDetail';
import { Invoices } from './pages/billing/Invoices';
import { Inventory } from './pages/inventory/Inventory';
import { Reports } from './pages/reports/Reports';

function Shell() {
  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/patients" element={<PatientList />} />
          <Route path="/patients/new" element={<PatientForm />} />
          <Route path="/patients/:id" element={<PatientDetail />} />
          <Route path="/appointments" element={<AppointmentCalendar />} />
          <Route path="/treatments" element={<TreatmentList />} />
          <Route path="/treatments/:id" element={<TreatmentDetail />} />
          <Route path="/billing" element={<Invoices />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/reports" element={<Reports />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/*" element={<Shell />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </HashRouter>
  );
}
