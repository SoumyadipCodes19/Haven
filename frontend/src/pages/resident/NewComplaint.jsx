import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createComplaint } from '../../services/api';
import toast from 'react-hot-toast';
import { FiUploadCloud, FiX } from 'react-icons/fi';

const CATEGORIES = ['Plumbing', 'Electrical', 'Cleaning', 'Security', 'Other'];

const NewComplaint = () => {
  const [formData, setFormData] = useState({ category: 'Plumbing', description: '' });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      if (selectedFile.size > 5 * 1024 * 1024) {
        return toast.error('File size should be less than 5MB');
      }
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(selectedFile);
    }
  };

  const removeFile = () => {
    setFile(null);
    setPreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.description.trim()) return toast.error('Description is required');
    
    setLoading(true);
    try {
      const data = new FormData();
      data.append('category', formData.category);
      data.append('description', formData.description);
      if (file) {
        data.append('photo', file);
      }
      
      await createComplaint(data);
      toast.success('Complaint created successfully!');
      navigate('/resident/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 className="mb-4">Raise a New Complaint</h2>
      <div className="glass-card-solid">
        <form onSubmit={handleSubmit} className="flex-col gap-4" style={{ display: 'flex' }}>
          
          <div className="form-group">
            <label>Category</label>
            <select
              className="input-field"
              value={formData.category}
              onChange={e => setFormData({...formData, category: e.target.value})}
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              className="input-field"
              rows="4"
              placeholder="Describe your issue in detail..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              required
            ></textarea>
          </div>

          <div className="form-group">
            <label>Photo (Optional)</label>
            {!preview ? (
              <div 
                style={{ 
                  border: '2px dashed rgba(0,0,0,0.2)', 
                  borderRadius: '8px', 
                  padding: '24px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: 'rgba(0,0,0,0.02)'
                }}
                onClick={() => document.getElementById('photo-upload').click()}
              >
                <FiUploadCloud size={32} style={{ color: 'var(--text-secondary)', marginBottom: '8px' }} />
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Click to upload a photo (Max 5MB)</p>
                <input 
                  id="photo-upload" 
                  type="file" 
                  accept="image/jpeg, image/png, image/webp" 
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
              </div>
            ) : (
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <img src={preview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px', border: '1px solid #ddd' }} />
                <button 
                  type="button" 
                  onClick={removeFile}
                  style={{ position: 'absolute', top: '-10px', right: '-10px', background: 'var(--danger)', color: 'white', border: 'none', borderRadius: '50%', width: '24px', height: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <FiX size={14} />
                </button>
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary mt-4" disabled={loading} style={{ justifyContent: 'center' }}>
            {loading ? 'Submitting...' : 'Submit Complaint'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default NewComplaint;
