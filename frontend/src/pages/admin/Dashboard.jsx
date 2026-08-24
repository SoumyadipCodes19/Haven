import React, { useEffect, useState } from 'react';
import { getDashboard } from '../../services/api';
import StatsCard from '../../components/StatsCard';
import ComplaintCard from '../../components/ComplaintCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { FiList, FiAlertCircle, FiCheckCircle, FiClock, FiActivity } from 'react-icons/fi';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await getDashboard();
      setData(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="center-spinner"><LoadingSpinner /></div>;
  if (!data) return <div>Failed to load dashboard</div>;

  return (
    <div>
      <h2 className="mb-4">Admin Overview</h2>
      
      <div className="stats-grid">
        <StatsCard title="Total Complaints" value={data.totalComplaints} icon={FiList} color="#6c63ff" />
        <StatsCard title="Open" value={data.countByStatus?.OPEN || 0} icon={FiAlertCircle} color="#0284c7" />
        <StatsCard title="In Progress" value={data.countByStatus?.IN_PROGRESS || 0} icon={FiActivity} color="#d97706" />
        <StatsCard title="Resolved" value={data.countByStatus?.RESOLVED || 0} icon={FiCheckCircle} color="#16a34a" />
        <StatsCard title="Overdue" value={data.overdueCount} icon={FiClock} color="#ff1744" />
      </div>

      <div className="mt-4 mb-4">
        <h3 className="mb-4">Complaints by Category</h3>
        <div className="stats-grid">
          {Object.entries(data.countByCategory || {}).map(([cat, count]) => (
            <div key={cat} className="glass-card-solid flex justify-between items-center" style={{ padding: '16px' }}>
              <span style={{ fontWeight: 500 }}>{cat}</span>
              <span className="badge badge-low" style={{ fontSize: '1rem', padding: '4px 12px' }}>{count}</span>
            </div>
          ))}
          {Object.keys(data.countByCategory || {}).length === 0 && (
            <div className="text-secondary">No categories found.</div>
          )}
        </div>
      </div>

      <div className="mt-4">
        <h3 className="mb-4">Recent Complaints</h3>
        {data.recentComplaints && data.recentComplaints.length > 0 ? (
          <div className="complaints-grid">
            {data.recentComplaints.map(complaint => (
              <ComplaintCard key={complaint.id} complaint={complaint} />
            ))}
          </div>
        ) : (
          <EmptyState message="No complaints yet." />
        )}
      </div>
    </div>
  );
};

export default Dashboard;
