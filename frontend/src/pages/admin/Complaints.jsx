import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getComplaints } from '../../services/api';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { FiAlertTriangle } from 'react-icons/fi';

const Complaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: '', status: '', priority: '', dateFrom: '', dateTo: '' });
  const navigate = useNavigate();

  useEffect(() => {
    fetchComplaints();
  }, [filters]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const activeFilters = Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== ''));
      const res = await getComplaints(activeFilters);
      setComplaints(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const clearFilters = () => {
    setFilters({ category: '', status: '', priority: '', dateFrom: '', dateTo: '' });
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== '');

  return (
    <div>
      <h2 className="mb-4">All Complaints</h2>
      
      <div className="glass-card-solid mb-4" style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
        <select name="category" value={filters.category} onChange={handleFilterChange} className="input-field" style={{ width: 'auto', minWidth: '150px' }}>
          <option value="">All Categories</option>
          <option value="Plumbing">Plumbing</option>
          <option value="Electrical">Electrical</option>
          <option value="Cleaning">Cleaning</option>
          <option value="Security">Security</option>
          <option value="Other">Other</option>
        </select>
        
        <select name="status" value={filters.status} onChange={handleFilterChange} className="input-field" style={{ width: 'auto', minWidth: '140px' }}>
          <option value="">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
        </select>
        
        <select name="priority" value={filters.priority} onChange={handleFilterChange} className="input-field" style={{ width: 'auto', minWidth: '140px' }}>
          <option value="">All Priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>

        <div className="flex items-center gap-2">
          <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>From:</label>
          <input 
            type="date" 
            name="dateFrom" 
            value={filters.dateFrom} 
            onChange={handleFilterChange} 
            className="input-field" 
            style={{ width: 'auto' }} 
          />
        </div>

        <div className="flex items-center gap-2">
          <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>To:</label>
          <input 
            type="date" 
            name="dateTo" 
            value={filters.dateTo} 
            onChange={handleFilterChange} 
            className="input-field" 
            style={{ width: 'auto' }} 
          />
        </div>

        {hasActiveFilters && (
          <button onClick={clearFilters} className="btn" style={{ background: 'rgba(0,0,0,0.05)', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Clear Filters
          </button>
        )}
      </div>

      <div className="table-container">
        {loading ? (
          <div className="center-spinner"><LoadingSpinner /></div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Resident</th>
                <th>Flat</th>
                <th>Category</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {complaints.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center">No complaints found.</td>
                </tr>
              ) : (
                complaints.map(complaint => (
                  <tr 
                    key={complaint.id} 
                    onClick={() => navigate(`/admin/complaints/${complaint.id}`)}
                    style={{ cursor: 'pointer' }}
                    className={complaint.isOverdue ? 'overdue' : ''}
                  >
                    <td>#{complaint.id}</td>
                    <td>{complaint.user?.name || 'Unknown'}</td>
                    <td>{complaint.user?.flatNumber || '-'}</td>
                    <td>{complaint.category}</td>
                    <td><StatusBadge value={complaint.status} /></td>
                    <td><StatusBadge value={complaint.priority} /></td>
                    <td>{new Date(complaint.createdAt).toLocaleDateString()}</td>
                    <td>
                      {complaint.isOverdue && (
                        <span className="flex items-center gap-1" style={{ color: '#ff1744', fontSize: '0.8rem', fontWeight: 'bold' }}>
                          <FiAlertTriangle size={14} /> OVERDUE
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Complaints;
