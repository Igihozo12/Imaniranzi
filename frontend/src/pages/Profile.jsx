import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import '../components/Shared.css';
import './Auth.css';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api','') || 'http://localhost:5000';

export default function Profile() {
  const { user, token, login } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleFileChange = e => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleNameUpdate = async e => {
    e.preventDefault();
    if (!name.trim()) return setError('Name cannot be empty');
    setSaving(true); setError(''); setMsg('');
    try {
      await api('/auth/profile', { method:'PUT', body: JSON.stringify({ name }) });
      login({ ...user, name }, token);
      setMsg('Name updated successfully!');
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleAvatarUpload = async e => {
    e.preventDefault();
    if (!file) return setError('Choose an image file first');
    setSaving(true); setError(''); setMsg('');
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await fetch(`${import.meta.env.VITE_API_URL||'http://localhost:5000/api'}/auth/upload-avatar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      login({ ...user, avatar: data.avatar }, token);
      setMsg('Avatar updated!');
      setFile(null); setPreview(null);
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const avatarSrc = preview || (user?.avatar ? `${API_BASE}${user.avatar}` : null);

  return (
    <div style={{maxWidth:540}}>
      <div className="page-header"><h1>My Profile</h1></div>

      <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'14px',padding:'2rem',display:'flex',flexDirection:'column',gap:'1.5rem'}}>
        {/* Avatar */}
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'1rem'}}>
          <div style={{width:100,height:100,borderRadius:'50%',background:'var(--bg)',border:'3px solid var(--primary)',overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'2.5rem'}}>
            {avatarSrc ? <img src={avatarSrc} style={{width:'100%',height:'100%',objectFit:'cover'}} alt="avatar" /> : '👤'}
          </div>
          <div style={{textAlign:'center'}}>
            <div style={{fontWeight:700,fontSize:'1.1rem'}}>{user?.name}</div>
            <div style={{color:'var(--muted)',fontSize:'.9rem'}}>{user?.email}</div>
            <span className="badge badge-blue" style={{marginTop:'.35rem',textTransform:'capitalize'}}>{user?.role}</span>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {msg && <div className="alert alert-success">{msg}</div>}

        {/* Update name */}
        <div>
          <h3 style={{marginBottom:'.75rem',fontSize:'1rem',fontWeight:600}}>Update Name</h3>
          <form onSubmit={handleNameUpdate} style={{display:'flex',gap:'.75rem'}}>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Full name"
              style={{flex:1,padding:'.65rem 1rem',border:'1.5px solid var(--border)',borderRadius:'8px',background:'var(--bg)',color:'var(--text)',fontSize:'.9rem'}} />
            <button type="submit" className="btn btn-primary" disabled={saving}>Save</button>
          </form>
        </div>

        {/* Upload avatar */}
        <div>
          <h3 style={{marginBottom:'.75rem',fontSize:'1rem',fontWeight:600}}>Upload Profile Picture</h3>
          <form onSubmit={handleAvatarUpload} style={{display:'flex',flexDirection:'column',gap:'.75rem'}}>
            <input type="file" accept="image/*" onChange={handleFileChange}
              style={{padding:'.5rem',border:'1.5px solid var(--border)',borderRadius:'8px',background:'var(--bg)',color:'var(--text)'}} />
            <button type="submit" className="btn btn-primary" disabled={saving||!file}>
              {saving ? 'Uploading…' : '📷 Upload Avatar'}
            </button>
          </form>
        </div>

        <div style={{borderTop:'1px solid var(--border)',paddingTop:'1rem'}}>
          <h3 style={{marginBottom:'.5rem',fontSize:'1rem',fontWeight:600}}>Account Info</h3>
          <div style={{display:'grid',gap:'.5rem',fontSize:'.9rem',color:'var(--muted)'}}>
            <div>📧 {user?.email}</div>
            <div>🎭 Role: <span style={{textTransform:'capitalize',color:'var(--text)',fontWeight:500}}>{user?.role}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
