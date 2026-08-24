import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiHome, FiLayers } from 'react-icons/fi';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', confirmPassword: '', flatNumber: ''
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return toast.error("Passwords don't match");
    }
    setLoading(true);
    try {
      const data = await register(formData.name, formData.email, formData.password, formData.flatNumber);
      toast.success('Registration successful!');
      navigate('/resident/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div className="glass-card scale-in" style={{ width: '100%', maxWidth: '450px' }}>
        <div className="text-center mb-4">
          <h1 style={{ fontSize: '1.8rem', marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <FiLayers style={{ color: 'var(--secondary)' }} /> Create Account
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)' }}>Join Haven</p>
        </div>

        <form onSubmit={handleSubmit} className="flex-col gap-4" style={{ display: 'flex' }}>
          <div>
            <div className="light-bg" style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.9)', borderRadius: '8px', padding: '0 12px' }}>
              <FiUser style={{ color: 'var(--text-secondary)' }} />
              <input type="text" name="name" placeholder="Full Name" className="input-field" style={{ border: 'none', background: 'transparent' }} onChange={handleChange} required />
            </div>
          </div>
          <div>
            <div className="light-bg" style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.9)', borderRadius: '8px', padding: '0 12px' }}>
              <FiMail style={{ color: 'var(--text-secondary)' }} />
              <input type="email" name="email" placeholder="Email Address" className="input-field" style={{ border: 'none', background: 'transparent' }} onChange={handleChange} required />
            </div>
          </div>
          <div>
            <div className="light-bg" style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.9)', borderRadius: '8px', padding: '0 12px' }}>
              <FiHome style={{ color: 'var(--text-secondary)' }} />
              <input type="text" name="flatNumber" placeholder="Flat Number (e.g. A-101)" className="input-field" style={{ border: 'none', background: 'transparent' }} onChange={handleChange} required />
            </div>
          </div>
          <div>
            <div className="light-bg" style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.9)', borderRadius: '8px', padding: '0 12px' }}>
              <FiLock style={{ color: 'var(--text-secondary)' }} />
              <input type="password" name="password" placeholder="Password" className="input-field" style={{ border: 'none', background: 'transparent' }} onChange={handleChange} required minLength="6" />
            </div>
          </div>
          <div>
            <div className="light-bg" style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.9)', borderRadius: '8px', padding: '0 12px' }}>
              <FiLock style={{ color: 'var(--text-secondary)' }} />
              <input type="password" name="confirmPassword" placeholder="Confirm Password" className="input-field" style={{ border: 'none', background: 'transparent' }} onChange={handleChange} required minLength="6" />
            </div>
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '8px' }} disabled={loading}>
            {loading ? 'Registering...' : 'Sign Up'}
          </button>
        </form>

        <div className="text-center mt-4">
          <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--secondary)', textDecoration: 'none', fontWeight: 'bold' }}>Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
