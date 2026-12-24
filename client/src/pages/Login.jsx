import React from "react";
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@shreetraders.com');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-screen">
      <div className="login-art">
        <div className="brand-mark large">ST</div>
        <span className="eyebrow">WHOLESALE BUSINESS ERP</span>
        <h1>Keep your trade<br />moving forward.</h1>
        <p>Customers, products, orders and stock — together in one place.</p>
        <div className="login-foot">Shree Traders · Madhya Pradesh</div>
      </div>
      <div className="login-panel">
        <div className="login-form-wrap">
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Sign in to your account</h2>
          <p className="muted">Use the login details provided by your administrator.</p>
          <form onSubmit={submit} className="form-stack">
            <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
            <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
            {error && <div className="alert error">{error}</div>}
            <button className="primary-button" disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
          </form>
          <div className="demo-note"><strong>Demo accounts</strong><br />Admin: admin@shreetraders.com / Admin@123<br />Sales: sales@shreetraders.com / Sales@123</div>
        </div>
      </div>
    </div>
  );
}
