import { useContext } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Wallet, MessageSquareWarning, Megaphone, User, LogOut } from 'lucide-react';
import './TenantLayout.css';

export default function TenantLayout() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    if (!confirm('Keluar dari aplikasi?')) return;
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Tagihan', path: '/home', icon: Wallet },
    { label: 'Aduan', path: '/complaints', icon: MessageSquareWarning },
    { label: 'Info Kos', path: '/announcements', icon: Megaphone },
    { label: 'Profil', path: '/profile', icon: User },
  ];

  return (
    <div className="mobile-viewport">
      <div className="mobile-shell">
        <header className="mobile-header">
          <div>
            <p className="text-xs text-blue-100">Halo, Penghuni</p>
            <h1 className="text-base font-bold tracking-tight">{user?.name}</h1>
          </div>
          <button
            onClick={handleLogout}
            title="Keluar"
            className="p-2 bg-blue-700/60 hover:bg-blue-700 rounded-full text-white transition"
          >
            <LogOut size={16} />
          </button>
        </header>

        <main className="mobile-content">
          <Outlet />
        </main>

        <nav className="bottom-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={20} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}