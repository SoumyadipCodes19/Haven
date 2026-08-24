import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getComplaints } from '../../services/api';
import ComplaintCard from '../../components/ComplaintCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { FiPlus } from 'react-icons/fi';

const Dashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await getComplaints();
      setComplaints(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredComplaints = complaints.filter(c => filter === 'ALL' || c.status === filter);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2>My Complaints ({complaints.length})</h2>
        <Link to="/resident/complaints/new" className="btn btn-primary">
          <FiPlus /> New Complaint
        </Link>
      </div>

      <div className="flex gap-2 mb-4">
        {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'].map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className="btn"
            style={{
              padding: '6px 12px',
              fontSize: '0.85rem',
              background: filter === status ? 'var(--primary)' : 'rgba(0,0,0,0.05)',
              color: filter === status ? 'white' : 'var(--text-secondary)'
            }}
          >
            {status.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="center-spinner"><LoadingSpinner /></div>
      ) : filteredComplaints.length === 0 ? (
        <EmptyState message="No complaints found." />
      ) : (
        <div className="complaints-grid">
          {filteredComplaints.map(complaint => (
            <ComplaintCard key={complaint.id} complaint={complaint} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
