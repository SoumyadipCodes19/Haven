import React, { useEffect, useState } from 'react';
import { getNotices, createNotice } from '../../services/api';
import NoticeCard from '../../components/NoticeCard';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import toast from 'react-hot-toast';
import { FiPlus } from 'react-icons/fi';

const Notices = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '', isImportant: false });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const res = await getNotices();
      setNotices(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createNotice(formData);
      toast.success('Notice created successfully');
      setIsModalOpen(false);
      setFormData({ title: '', content: '', isImportant: false });
      fetchNotices();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create notice');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="flex justify-between items-center mb-4">
        <h2>Manage Notices</h2>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <FiPlus /> Create Notice
        </button>
      </div>
      
      {loading ? (
        <div className="center-spinner"><LoadingSpinner /></div>
      ) : notices.length === 0 ? (
        <EmptyState message="No notices at the moment." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {notices.map(notice => (
            <NoticeCard key={notice.id} notice={notice} />
          ))}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create New Notice">
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="form-group">
            <label>Title</label>
            <input 
              type="text" 
              className="input-field" 
              value={formData.title} 
              onChange={e => setFormData({...formData, title: e.target.value})} 
              required 
            />
          </div>
          <div className="form-group">
            <label>Content</label>
            <textarea 
              className="input-field" 
              rows="5" 
              value={formData.content} 
              onChange={e => setFormData({...formData, content: e.target.value})} 
              required 
            ></textarea>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <input 
              type="checkbox" 
              id="isImportant" 
              checked={formData.isImportant} 
              onChange={e => setFormData({...formData, isImportant: e.target.checked})} 
            />
            <label htmlFor="isImportant" style={{ margin: 0, fontWeight: 500 }}>Mark as Important (High Priority)</label>
          </div>
          <button type="submit" className="btn btn-primary" style={{ justifyContent: 'center' }} disabled={submitting}>
            {submitting ? 'Creating...' : 'Publish Notice'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Notices;
