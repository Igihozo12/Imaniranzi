import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import './Auth.css';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'student' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    if (!form.name.trim()) return 'Name is required';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) return 'Valid email required';
    if (form.password.length < 6) return 'Password must be at least 6 characters';
    if (form.password !== form.confirm) return 'Passwords do not match';
    return null;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const err = validate();
    if (err) return setError(err);
    setLoading(true); setError('');
    try {
      const { name, email, password, role } = form;
      const data = await api('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, role }) });
      login(data.user, data.token);
      navigate('/');
    } catch (e) {
      console.error('Register error:', e);
      let msg = e.message || 'An unknown error occurred';
      if (msg.toLowerCase().includes('network')) {
        msg += '. Could not reach backend — is your API server running and is `VITE_API_URL` configured?';
      }
      setError(msg);
    }
    finally { setLoading(false); }
  };

  const set = k => e => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🏫 EduTrack</div>
        <h2>Create your account</h2>
        {error && <div className="auth-error">{error}</div>}
        <form onSubmit={handleSubmit} style={{display:'flex',flexDirection:'column',gap:'.85rem'}}>
          <input placeholder="Full name" value={form.name} onChange={set('name')} />
          <input type="email" placeholder="Email address" value={form.email} onChange={set('email')} />
          <select value={form.role} onChange={set('role')}>
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
            <option value="admin">Admin</option>
          </select>
          <input type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={set('password')} />
          <input type="password" placeholder="Confirm password" value={form.confirm} onChange={set('confirm')} />
          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>
        <div className="auth-links">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
