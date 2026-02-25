import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { User, Lock, Mail, ChevronRight, Activity, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../utils/api.js';

export default function Login({ isSignup }) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    role: 'patient'
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isSignup) {
        // POST /api/auth/signup
        const data = await apiFetch('/auth/signup', {
          method: 'POST',
          body: JSON.stringify({
            name: formData.fullName,
            email: formData.email,
            password: formData.password,
            role: formData.role
          })
        });
        // data = { _id, name, email, role, token }
        login(data);
        navigate('/dashboard');
      } else {
        // POST /api/auth/login
        const data = await apiFetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            email: formData.email,
            password: formData.password
          })
        });
        login(data);
        // doctors go to doctor dashboard, patients to normal dashboard
        if (data.role === 'doctor') {
          navigate('/dashboard');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <Link to="/" className="login-logo">
              <Activity className="logo-icon" />
              <span>MediVerse</span>
            </Link>
            <h1>{isSignup ? 'Create account' : 'Welcome back'}</h1>
            <p className="login-subtext">
              {isSignup ? 'Start your journey to better health' : 'Access your medical dashboard'}
            </p>
          </div>

          {error && (
            <div className="login-error">
              <span>⚠️</span> {error}
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit}>
            {isSignup && (
              <>
                <div className="input-group">
                  <User className="input-icon" />
                  <input
                    type="text"
                    placeholder="Full Name"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  />
                </div>
                <div className="input-group">
                  <ShieldCheck className="input-icon" />
                  <select
                    value={formData.role}
                    className="role-select"
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  >
                    <option value="patient">I am a Patient</option>
                    <option value="doctor">I am a Doctor</option>
                  </select>
                </div>
              </>
            )}
            <div className="input-group">
              <Mail className="input-icon" />
              <input
                type="email"
                placeholder="Email address"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="input-group">
              <Lock className="input-icon" />
              <input
                type="password"
                placeholder="Password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            {!isSignup && (
              <div className="form-options">
                <label className="checkbox-container">
                  <input type="checkbox" />
                  <span className="checkmark"></span>
                  Remember me
                </label>
                <a href="#" className="forgot-password">Forgot password?</a>
              </div>
            )}

            <button type="submit" className="login-btn" disabled={submitting}>
              {submitting ? 'Please wait…' : (isSignup ? 'Create Account' : 'Sign In')}
              {!submitting && <ChevronRight size={18} />}
            </button>
          </form>

          <div className="login-footer">
            <p>
              {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
              <Link to={isSignup ? '/login' : '/signup'}>
                {isSignup ? 'Login here' : 'Sign up for free'}
              </Link>
            </p>
          </div>
        </div>

        <div className="login-visual">
          <div className="floating-icons">
            <div className="float-item blue">🧬</div>
            <div className="float-item teal">💓</div>
            <div className="float-item sky">💊</div>
          </div>
          <div className="visual-content">
            <h2>Your Health, <br /><span className="gradient-text">In Your Hands.</span></h2>
            <p>The most advanced AI healthcare platform ever built.</p>
          </div>
        </div>
      </div>

      <style jsx>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #f8fbff 0%, #e6f4ff 100%);
          padding: 24px;
        }
        .login-container {
          max-width: 1000px;
          width: 100%;
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: white;
          border-radius: 32px;
          overflow: hidden;
          box-shadow: 0 24px 80px rgba(0,119,255,0.12);
        }
        .login-card {
          padding: 60px;
          display: flex;
          flex-direction: column;
        }
        .login-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          font-family: var(--font-display);
          font-size: 1.5rem;
          font-weight: 800;
          background: linear-gradient(135deg, var(--blue), var(--teal));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 40px;
        }
        .logo-icon { color: var(--blue); stroke-width: 3px; }
        .login-card h1 { font-family: var(--font-display); font-size: 2rem; font-weight: 800; margin-bottom: 8px; }
        .login-subtext { color: var(--text-secondary); margin-bottom: 40px; }
        .login-error {
          background: #fff5f5; color: #dc2626; padding: 14px 18px; border-radius: 14px;
          margin-bottom: 20px; font-size: 14px; border: 1px solid #ffe0e0;
          display: flex; align-items: center; gap: 8px;
        }
        .input-group {
          position: relative;
          margin-bottom: 20px;
        }
        .input-icon {
          position: absolute;
          left: 20px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-muted);
          width: 20px;
        }
        .input-group input, .role-select {
          width: 100%;
          padding: 16px 20px 16px 56px;
          border-radius: 16px;
          border: 1px solid #eef2f7;
          background: #fcfdfe;
          font-size: 15px;
          transition: all 0.3s;
          appearance: auto;
        }
        .input-group input:focus, .role-select:focus {
          border-color: var(--blue);
          box-shadow: 0 0 0 4px rgba(0,119,255,0.06);
          outline: none;
        }
        .form-options {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
          font-size: 14px;
        }
        .login-btn {
          width: 100%;
          padding: 18px;
          border-radius: 16px;
          background: linear-gradient(135deg, var(--blue), var(--teal));
          color: white;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: all 0.3s;
          box-shadow: 0 8px 24px rgba(0,119,255,0.2);
        }
        .login-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 12px 32px rgba(0,119,255,0.3);
        }
        .login-btn:disabled { opacity: 0.7; cursor: wait; }
        .login-footer {
          margin-top: 40px;
          text-align: center;
          font-size: 14px;
          color: var(--text-secondary);
        }
        .login-footer a { color: var(--blue); font-weight: 600; }
        .login-visual {
          background: linear-gradient(135deg, rgba(0,119,255,0.05), rgba(0,194,184,0.1));
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 60px;
          position: relative;
        }
        .visual-content { text-align: center; }
        .visual-content h2 { font-size: 2.5rem; font-weight: 800; margin-bottom: 16px; }
        .floating-icons { position: absolute; inset: 0; pointer-events: none; }
        .float-item {
          position: absolute; width: 60px; height: 60px;
          display: flex; align-items: center; justify-content: center;
          background: white; border-radius: 20px; font-size: 24px;
          box-shadow: 0 12px 32px rgba(0,119,255,0.05);
          animation: float 4s infinite ease-in-out;
        }
        .blue { top: 20%; left: 20%; color: var(--blue); }
        .teal { top: 60%; right: 15%; color: var(--teal); animation-delay: 1s; }
        .sky { bottom: 20%; left: 30%; color: var(--blue); animation-delay: 2s; }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
        @media (max-width: 800px) {
          .login-container { grid-template-columns: 1fr; }
          .login-visual { display: none; }
        }
      `}</style>
    </div>
  );
}
