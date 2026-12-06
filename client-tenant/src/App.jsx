import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import TenantLayout from './layouts/TenantLayout';

import Login from './pages/Login';
import TenantHome from './pages/TenantHome';
import TenantComplaints from './pages/TenantComplaints';
import TenantAnnouncements from './pages/TenantAnnouncements';
import TenantProfile from './pages/TenantProfile';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute allowedRole="tenant" />}>
            <Route element={<TenantLayout />}>
              <Route path="/home" element={<TenantHome />} />
              <Route path="/complaints" element={<TenantComplaints />} />
              <Route path="/announcements" element={<TenantAnnouncements />} />
              <Route path="/profile" element={<TenantProfile />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}