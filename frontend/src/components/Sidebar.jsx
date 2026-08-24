import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiHome, FiAlertCircle, FiPlus, FiBell, FiSettings, FiList, FiLayers } from 'react-icons/fi';

const Sidebar = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const residentLinks = [
    { to: '/resident/dashboard', icon: FiHome, label: 'Dashboard' },
    { to: '/resident/complaints/new', icon: FiPlus, label: 'New Complaint' },
    { to: '/resident/notices', icon: FiBell, label: 'Notices' },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', icon: FiHome, label: 'Dashboard' },
    { to: '/admin/complaints', icon: FiList, label: 'All Complaints' },
    { to: '/admin/notices', icon: FiBell, label: 'Notices' },
    { to: '/admin/settings', icon: FiSettings, label: 'Settings' },
  ];

  const links = isAdmin ? adminLinks : residentLinks;

  return (
    <div style={{
      width: '260px',
      background: 'rgba(255, 255, 255, 0.1)',
      backdropFilter: 'blur(20px)',
      borderRight: '1px solid rgba(255, 255, 255, 0.2)',
      display: 'flex',
      flexDirection: 'column',
      padding: '24px 0',
      transition: 'all 0.3s ease'
    }} className="sidebar">
      
      <div style={{ padding: '0 24px', marginBottom: '32px' }}>
        <h1 style={{ color: 'white', fontSize: '1.5rem', margin: 0, fontWeight: 700, letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FiLayers style={{ color: 'var(--secondary)' }} /> Haven<span style={{ color: 'var(--secondary)' }}>.</span>
        </h1>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px', padding: '0 16px' }}>
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '12px',
                color: isActive ? 'white' : 'rgba(255, 255, 255, 0.7)',
                background: isActive ? 'linear-gradient(135deg, var(--primary), #8e84ff)' : 'transparent',
                textDecoration: 'none',
                fontWeight: isActive ? 600 : 500,
                transition: 'all 0.2s ease',
                boxShadow: isActive ? '0 4px 15px rgba(108, 99, 255, 0.4)' : 'none'
              })}
            >
              <Icon size={20} />
              <span>{link.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;
