import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link';

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span className="brand-icon">⚡</span> TaskFlow
      </div>
      <div className="nav-links">
        <Link to="/dashboard" className={isActive('/dashboard')}>Dashboard</Link>
        {isAdmin && <Link to="/admin" className={isActive('/admin')}>Admin Panel</Link>}
      </div>
      <div className="nav-user">
        <span className="user-info">
          <span className="role-badge">{user?.role}</span>
          {user?.name}
        </span>
        <button className="btn btn-sm btn-outline" onClick={handleLogout}>Log out</button>
      </div>
    </nav>
  );
}
