import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getComplaint } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { FiArrowLeft, FiClock } from 'react-icons/fi';

const ComplaintDetail = () => {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const res = await getComplaint(id);
      setComplaint(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="center-spinner"><LoadingSpinner /></div>;
  if (!complaint) return <div>Complaint not found</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <Link to="/resident/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: 'var(--text-secondary)', marginBottom: '16px' }}>
        <FiArrowLeft /> Back to Dashboard
      </Link>
      
      <div className="glass-card-solid">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 style={{ margin: '0 0 8px 0' }}>{complaint.category} Issue</h2>
            <div className="text-secondary flex items-center gap-2" style={{ fontSize: '0.9rem' }}>
              <FiClock /> {new Date(complaint.createdAt).toLocaleString()}
            </div>
          </div>
          <div className="flex gap-2">
            <StatusBadge value={complaint.status} />
            <StatusBadge value={complaint.priority} />
            {complaint.isOverdue && <span className="badge badge-high">OVERDUE</span>}
          </div>
        </div>

        <div style={{ background: 'rgba(0,0,0,0.02)', padding: '16px', borderRadius: '8px', margin: '24px 0' }}>
          <p style={{ margin: 0, whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{complaint.description}</p>
        </div>

        {complaint.photoUrl && (
          <div className="mb-4">
            <h4 className="mb-2">Attachment</h4>
            <img 
              src={complaint.photoUrl} 
              alt="Complaint Attachment" 
              style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '8px', border: '1px solid #eee' }} 
            />
          </div>
        )}

        <div style={{ marginTop: '32px' }}>
          <h3>Update History</h3>
          {complaint.history && complaint.history.length > 0 ? (
            <div className="timeline">
              {complaint.history.map((item, index) => (
                <div key={index} className="timeline-item">
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                    {new Date(item.createdAt).toLocaleString()} • by {item.changedBy?.name || 'System'}
                  </div>
                  <div className="flex gap-2 items-center mb-2" style={{ fontSize: '0.9rem' }}>
                    <StatusBadge value={item.oldStatus} /> 
                    <span className="text-secondary">→</span> 
                    <StatusBadge value={item.newStatus} />
                  </div>
                  {item.note && (
                    <div style={{ background: '#f9fafb', padding: '8px 12px', borderRadius: '6px', fontSize: '0.9rem', color: '#4b5563', borderLeft: '3px solid var(--primary)' }}>
                      {item.note}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-secondary" style={{ marginTop: '16px' }}>No updates yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ComplaintDetail;
