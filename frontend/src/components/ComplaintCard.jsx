import React from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { FiAlertCircle, FiTool, FiZap, FiDroplet, FiShield } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const categoryIcons = {
  Plumbing: FiDroplet,
  Electrical: FiZap,
  Cleaning: FiTool,
  Security: FiShield,
  Other: FiAlertCircle
};

const ComplaintCard = ({ complaint }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const Icon = categoryIcons[complaint.category] || FiAlertCircle;
  
  const handleClick = () => {
    const basePath = user.role === 'ADMIN' ? '/admin' : '/resident';
    navigate(`${basePath}/complaints/${complaint.id}`);
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px', cursor: 'pointer' }} onClick={handleClick}>
      <div className="flex justify-between items-start">
        <div className="flex gap-2 items-center">
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '10px', borderRadius: '8px' }}>
            <Icon size={20} />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{complaint.category}</h3>
            <span style={{ fontSize: '0.8rem', opacity: 0.8 }}>{new Date(complaint.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
        {complaint.isOverdue && <span style={{ color: '#ff1744', fontSize: '0.8rem', fontWeight: 'bold' }}>OVERDUE</span>}
      </div>
      
      <p style={{ margin: '12px 0', fontSize: '0.95rem', opacity: 0.9, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {complaint.description}
      </p>
      
      <div className="flex justify-between items-center" style={{ marginTop: 'auto' }}>
        <div className="flex gap-2">
          <StatusBadge value={complaint.status} />
          <StatusBadge value={complaint.priority} />
        </div>
        <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>Flat {complaint.user?.flatNumber || '-'}</span>
      </div>
    </div>
  );
};

export default ComplaintCard;
