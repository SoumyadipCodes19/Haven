import React, { useEffect, useState } from 'react';
import { getSettings, updateSettings } from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/LoadingSpinner';

const Settings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [threshold, setThreshold] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await getSettings();
      // Backend returns a key-value map: { overdue_threshold_days: "7" }
      const settingsMap = res.data;
      setThreshold(settingsMap['overdue_threshold_days'] || '7');
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!threshold || isNaN(threshold) || Number(threshold) < 1) {
      return toast.error('Please enter a valid number of days');
    }
    
    setSaving(true);
    try {
      await updateSettings('overdue_threshold_days', threshold);
      toast.success('Settings updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="center-spinner"><LoadingSpinner /></div>;

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 className="mb-4">System Settings</h2>
      
      <div className="glass-card-solid">
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          <div>
            <h3 style={{ marginBottom: '8px' }}>Overdue Threshold</h3>
            <p className="text-secondary" style={{ fontSize: '0.9rem', marginBottom: '16px' }}>
              Complaints older than this number of days without resolution will be flagged as overdue.
            </p>
            
            <div className="flex items-center gap-4">
              <input 
                type="number" 
                className="input-field" 
                style={{ width: '150px' }} 
                value={threshold}
                onChange={e => setThreshold(e.target.value)}
                min="1"
                required
              />
              <span className="text-secondary">days</span>
            </div>
          </div>

          <div style={{ marginTop: '16px' }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;
