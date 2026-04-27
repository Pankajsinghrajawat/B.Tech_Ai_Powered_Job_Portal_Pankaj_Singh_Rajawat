import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { loginUser } from '../store/slices/authSlice';

export default function Login() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  // --- Internal CSS Objects ---
  const styles = {
    container: {
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f8fafc', // Light greyish-blue background
      backgroundImage: 'radial-gradient(circle at 2px 2px, #e2e8f0 1px, transparent 0)',
      backgroundSize: '32px 32px',
      padding: '20px',
      fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    },
    card: {
      backgroundColor: '#ffffff',
      width: '100%',
      maxWidth: '420px',
      padding: '40px',
      borderRadius: '24px',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      border: '1px solid #f1f5f9',
    },
    title: {
      fontSize: '32px',
      fontWeight: '800',
      color: '#1e293b',
      textAlign: 'center',
      marginBottom: '10px',
      letterSpacing: '-0.025em',
    },
    subtitle: {
      textAlign: 'center',
      color: '#64748b',
      fontSize: '15px',
      marginBottom: '32px',
    },
    inputGroup: {
      marginBottom: '20px',
    },
    label: {
      display: 'block',
      fontSize: '13px',
      fontWeight: '600',
      color: '#475569',
      marginBottom: '8px',
      marginLeft: '4px',
    },
    input: {
      width: '100%',
      padding: '14px 16px',
      borderRadius: '12px',
      border: '1px solid #e2e8f0',
      backgroundColor: '#f8fafc',
      fontSize: '16px',
      outline: 'none',
      transition: 'all 0.2s ease',
      boxSizing: 'border-box',
    },
    button: {
      width: '100%',
      padding: '14px',
      backgroundColor: '#2563eb', // Blue-600
      color: 'white',
      border: 'none',
      borderRadius: '12px',
      fontSize: '16px',
      fontWeight: '700',
      cursor: 'pointer',
      marginTop: '12px',
      boxShadow: '0 10px 15px -3px rgba(37, 99, 235, 0.3)',
      transition: 'all 0.2s ease',
    },
    errorBox: {
      backgroundColor: '#fef2f2',
      border: '1px solid #fee2e2',
      color: '#b91c1c',
      padding: '12px',
      borderRadius: '8px',
      marginBottom: '20px',
      fontSize: '14px',
      textAlign: 'center',
    },
    footer: {
      marginTop: '28px',
      textAlign: 'center',
      fontSize: '14px',
      color: '#64748b',
    },
    link: {
      color: '#2563eb',
      textDecoration: 'none',
      fontWeight: '700',
      marginLeft: '5px',
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      toast.error('Please fill all fields');
      return;
    }
    try {
      const result = await dispatch(loginUser(formData));
      if (result.type === loginUser.fulfilled.type) {
        toast.success('Welcome back!');
        navigate('/dashboard');
      } else {
        toast.error(result.payload || 'Login failed');
      }
    } catch (err) {
      toast.error('Something went wrong');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Login</h2>
        <p style={styles.subtitle}>Welcome back! Please enter your details.</p>

        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="name@company.com"
              style={styles.input}
              onFocus={(e) => {
                e.target.style.borderColor = '#2563eb';
                e.target.style.backgroundColor = '#ffffff';
                e.target.style.boxShadow = '0 0 0 4px rgba(37, 99, 235, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.backgroundColor = '#f8fafc';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              style={styles.input}
              onFocus={(e) => {
                e.target.style.borderColor = '#2563eb';
                e.target.style.backgroundColor = '#ffffff';
                e.target.style.boxShadow = '0 0 0 4px rgba(37, 99, 235, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.backgroundColor = '#f8fafc';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ 
              ...styles.button, 
              opacity: loading ? 0.7 : 1,
              transform: loading ? 'scale(1)' : '' 
            }}
            onMouseOver={(e) => { if(!loading) e.target.style.backgroundColor = '#1d4ed8' }}
            onMouseOut={(e) => { if(!loading) e.target.style.backgroundColor = '#2563eb' }}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p style={styles.footer}>
          Don't have an account?
          <Link to="/signup" style={styles.link}>Sign up</Link>
        </p>
      </div>
    </div>
  );
}