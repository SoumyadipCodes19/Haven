import React from 'react';
import { useAuth } from '../context/AuthContext';
import { FiLogOut, FiMenu, FiLayers } from 'react-icons/fi';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <div style={{ 
      height: '70px', 
      background: 'rgba(255, 255, 255, 0.1)', 
      backdropFilter: 'blur(10px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
      color: 'white',
      boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)'
    }}>
      <div className="flex items-center gap-2">
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FiLayers style={{ color: 'var(--secondary)' }} /> <span className="hide-mobile">Haven</span>
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span style={{ fontWeight: 500 }}>{user?.name}</span>
          <span className={`badge ${user?.role === 'ADMIN' ? 'badge-high' : 'badge-open'}`}>
            {user?.role}
          </span>
        </div>
        <button onClick={logout} className="btn" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '8px' }} title="Logout">
          <FiLogOut size={20} />
        </button>
      </div>
    </div>
  );
};

export default Navbar;
