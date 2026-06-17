import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './Layout.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const navItems = [
    { to: '/', label: 'Dashboard', icon: '📊', end: true },
    { to: '/students', label: 'Students', icon: '👨‍🎓' },
    { to: '/teachers', label: 'Teachers', icon: '👩‍🏫' },
    { to: '/classes', label: 'Classes', icon: '📚' },
    { to: '/grades', label: 'Grades', icon: '📝' },
    { to: '/attendance', label: 'Attendance', icon: '📅' },
    { to: '/profile', label: 'Profile', icon: '👤' },
  ];

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">🏫 EduTrack</div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({isActive})=>isActive?'nav-link active':'nav-link'}>
              <span>{item.icon}</span> {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <span className="role-pill">{user?.role}</span>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <span className="welcome">Welcome, <strong>{user?.name}</strong></span>
          </div>
          <div className="topbar-right">
            <button onClick={toggle} className="theme-btn" title="Toggle theme">
              {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
            </button>
            <button onClick={handleLogout} className="logout-btn">↩ Logout</button>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
