import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import './Auth.css';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    if (!form.email) return 'Email is required';
    if (!/\S+@\S+\.\S+/.test(form.email)) return 'Enter a valid email';
    if (!form.password) return 'Password is required';
    return null;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const err = validate();
    if (err) return setError(err);
    setLoading(true); setError('');
    try {
      const data = await api('/auth/login', { method: 'POST', body: JSON.stringify(form) });
      login(data.user, data.token);
      navigate('/');
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🏫 EduTrack</div>
        <h2>Sign in to your account</h2>
        {error && <div className="auth-error">{error}</div>}
        <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:'.85rem'}}>
          <input type="email" placeholder="Email address" value={form.email}
            onChange={e=>setForm({...form,email:e.target.value})} />
          <input type="password" placeholder="Password" value={form.password}
            onChange={e=>setForm({...form,password:e.target.value})} />
          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
        <div className="auth-links">
          <Link to="/forgot-password">Forgot password?</Link>
          <span style={{margin:'0 .5rem'}}>·</span>
          <Link to="/register">Create account</Link>
        </div>
        <div className="auth-links" style={{fontSize:'.8rem',background:'var(--bg)',padding:'.6rem',borderRadius:'8px'}}>
          Demo admin: <strong>admin@edutrack.com</strong> / <strong>admin123</strong>
        </div>
      </div>
    </div>
  );
}
