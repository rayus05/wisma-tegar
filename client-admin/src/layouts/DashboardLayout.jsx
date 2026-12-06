import { useContext, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, BedDouble, UserCheck, Users, CreditCard, MessageSquareWarning, Megaphone, LogOut, Menu, X } from 'lucide-react';
import './DashboardLayout.css';

export default function DashboardLayout() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Kelola Kamar', path: '/rooms', icon: BedDouble },
    { label: 'Akun Penghuni', path: '/tenants', icon: UserCheck },
    { label: 'Penghuni & Sewa', path: '/leases', icon: Users },
    { label: 'Pembayaran', path: '/payments', icon: CreditCard },
    { label: 'Tiket Pengaduan', path: '/complaints', icon: MessageSquareWarning },
    { label: 'Pengumuman', path: '/announcements', icon: Megaphone },
  ];

  return (
    <div className="layout-container">
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-20 md:hidden" 
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <aside className={`sidebar ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="sidebar-header">
          <h1 className="sidebar-title">Wisma Tegar</h1>
          <button className="md:hidden text-slate-400" onClick={() => setIsMobileOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileOpen(false)}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="btn-logout">
            <LogOut size={18} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <div className="main-content">
        <header className="top-header">
          <button className="md:hidden text-gray-600" onClick={() => setIsMobileOpen(true)}>
            <Menu size={22} />
          </button>

          <h2 className="text-lg font-semibold text-gray-700 hidden md:block">Panel Pengelola</h2>

          <div className="user-profile">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
            </div>
            <div className="avatar">
              {user?.name?.charAt(0).toUpperCase() || 'A'}
            </div>
          </div>
        </header>

        <main className="content-body">
          <Outlet />
        </main>
      </div>
    </div>
  );
}