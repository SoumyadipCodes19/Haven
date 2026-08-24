import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getComplaint, updateComplaint } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiClock, FiUser, FiHome } from 'react-icons/fi';

const ComplaintDetail = () => {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [updateData, setUpdateData] = useState({ status: '', priority: '', note: '' });

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const res = await getComplaint(id);
      const c = res.data;
      setComplaint(c);
      setUpdateData({
        status: c.status,
        priority: c.priority,
        note: ''
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      await updateComplaint(id, updateData);
      toast.success('Complaint updated successfully');
      setUpdateData({ ...updateData, note: '' });
      fetchComplaint();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="center-spinner"><LoadingSpinner /></div>;
  if (!complaint) return <div>Complaint not found</div>;

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
      
      {/* Main Detail Column */}
      <div>
        <Link to="/admin/complaints" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: 'var(--text-secondary)', marginBottom: '16px' }}>
          <FiArrowLeft /> Back to Complaints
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

          <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', background: '#f9fafb', padding: '12px', borderRadius: '8px' }}>
            <div className="flex items-center gap-2" style={{ fontSize: '0.95rem' }}>
              <FiUser className="text-secondary" /> <b>{complaint.user?.name || 'Unknown'}</b>
            </div>
            <div className="flex items-center gap-2" style={{ fontSize: '0.95rem' }}>
              <FiHome className="text-secondary" /> Flat {complaint.user?.flatNumber || '-'}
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

      {/* Admin Controls Column */}
      <div>
        <div className="glass-card-solid" style={{ position: 'sticky', top: '24px' }}>
          <h3 className="mb-4">Admin Controls</h3>
          <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label>Update Status</label>
              <select 
                className="input-field" 
                value={updateData.status} 
                onChange={e => setUpdateData({...updateData, status: e.target.value})}
              >
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RESOLVED">Resolved</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Update Priority</label>
              <select 
                className="input-field" 
                value={updateData.priority} 
                onChange={e => setUpdateData({...updateData, priority: e.target.value})}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            <div className="form-group">
              <label>Add Note (Optional)</label>
              <textarea 
                className="input-field" 
                rows="3" 
                placeholder="Reason for change..."
                value={updateData.note}
                onChange={e => setUpdateData({...updateData, note: e.target.value})}
              ></textarea>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={updating}>
              {updating ? 'Updating...' : 'Update Complaint'}
            </button>
          </form>
        </div>
      </div>
      
    </div>
  );
};

export default ComplaintDetail;
