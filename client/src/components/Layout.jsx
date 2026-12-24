import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const links = [
  ['/', 'Dashboard'],
  ['/customers', 'Customers'],
  ['/products', 'Products'],
  ['/orders', 'Sales orders'],
  ['/inventory', 'Inventory'],
  ['/invoices', 'Invoices']
];

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-mark">ST</div>
        <h2>Shree Traders</h2>
        <p className="side-caption">Sales & Inventory</p>
        <div className="user-card">
          <div className="avatar">{user?.name?.charAt(0) || 'U'}</div>
          <div><strong>{user?.name}</strong><small>{user?.role}</small></div>
        </div>
        <nav>
          {links.map(([path, label]) => (
            <NavLink key={path} to={path} end={path === '/'}>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="logout-button" onClick={logout}>Sign out</button>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div><span className="eyebrow">BUSINESS MANAGEMENT</span><strong>Shree Traders ERP</strong></div>
          <span className="topbar-role">{user?.role}</span>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
