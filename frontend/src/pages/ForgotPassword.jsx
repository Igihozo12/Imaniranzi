import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import './Auth.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!email) return setError('Email is required');
    setLoading(true); setError(''); setMsg('');
    try {
      const data = await api('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
      setMsg(data.message);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🏫 EduTrack</div>
        <h2>Reset your password</h2>
        <p style={{textAlign:'center',color:'var(--muted)',fontSize:'.9rem'}}>
          Enter your email and we'll send you a reset link.
        </p>
        {error && <div className="auth-error">{error}</div>}
        {msg && <div className="auth-success">{msg}</div>}
        <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:'.85rem'}}>
          <input type="email" placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)} />
          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? 'Sending…' : 'Send Reset Link'}
          </button>
        </form>
        <div className="auth-links"><Link to="/login">← Back to sign in</Link></div>
      </div>
    </div>
  );
}
