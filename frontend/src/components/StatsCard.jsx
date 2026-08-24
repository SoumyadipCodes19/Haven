import React from 'react';

const StatsCard = ({ title, value, icon: Icon, color }) => {
  return (
    <div className="glass-card flex items-center gap-4" style={{ borderLeft: `4px solid ${color}` }}>
      <div style={{ background: `${color}20`, padding: '16px', borderRadius: '12px', color: color }}>
        <Icon size={24} />
      </div>
      <div>
        <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{value}</div>
        <div className="text-secondary" style={{ fontSize: '0.9rem', color: 'var(--text-glass)' }}>{title}</div>
      </div>
    </div>
  );
};

export default StatsCard;
