import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../utils/api';
import './Auth.css';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password.length < 6) return setError('Password must be at least 6 characters');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    setLoading(true); setError('');
    try {
      await api('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password: form.password }) });
      alert('Password reset! You can now log in.');
      navigate('/login');
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🏫 EduTrack</div>
        <h2>Set new password</h2>
        {error && <div className="auth-error">{error}</div>}
        <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:'.85rem'}}>
          <input type="password" placeholder="New password (min 6 chars)"
            value={form.password} onChange={e=>setForm({...form,password:e.target.value})} />
          <input type="password" placeholder="Confirm new password"
            value={form.confirm} onChange={e=>setForm({...form,confirm:e.target.value})} />
          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? 'Saving…' : 'Reset Password'}
          </button>
        </form>
        <div className="auth-links"><Link to="/login">← Back to sign in</Link></div>
      </div>
    </div>
  );
}
