import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiLayers } from 'react-icons/fi';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(email, password);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate(data.user.role === 'ADMIN' ? '/admin/dashboard' : '/resident/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div className="glass-card scale-in" style={{ width: '100%', maxWidth: '400px' }}>
        <div className="text-center mb-4">
          <h1 style={{ fontSize: '2rem', marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <FiLayers style={{ color: 'var(--secondary)' }} /> Haven
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)' }}>Login to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="flex-col gap-4" style={{ display: 'flex' }}>
          <div>
            <div className="light-bg" style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.9)', borderRadius: '8px', padding: '0 12px' }}>
              <FiMail style={{ color: 'var(--text-secondary)' }} />
              <input
                type="email"
                placeholder="Email Address"
                className="input-field"
                style={{ border: 'none', background: 'transparent' }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <div className="light-bg" style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.9)', borderRadius: '8px', padding: '0 12px' }}>
              <FiLock style={{ color: 'var(--text-secondary)' }} />
              <input
                type="password"
                placeholder="Password"
                className="input-field"
                style={{ border: 'none', background: 'transparent' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          
          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '8px' }} disabled={loading}>
            {loading ? 'Logging in...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center mt-4">
          <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.8)' }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--secondary)', textDecoration: 'none', fontWeight: 'bold' }}>Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
