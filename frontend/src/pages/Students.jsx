import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { exportToCSV } from '../utils/export';
import Modal from '../components/Modal';
import '../components/Shared.css';

const API_BASE = import.meta.env.VITE_API_URL?.replace('/api','') || 'http://localhost:5000';
const emptyForm = { name:'', email:'', password:'' };

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // 'add' | 'edit'
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetch$ = async (q='') => {
    setLoading(true);
    try { const d = await api(`/students${q?`?search=${q}`:''}`); setStudents(d); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch$(search); }, [search]);

  const openAdd = () => { setForm(emptyForm); setError(''); setModal('add'); };
  const openEdit = s => { setSelected(s); setForm({name:s.name,email:s.email,password:''}); setError(''); setModal('edit'); };
  const closeModal = () => { setModal(null); setSelected(null); };

  const validate = () => {
    if (!form.name.trim()) return 'Name required';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) return 'Valid email required';
    if (modal==='add' && form.password.length < 6) return 'Password min 6 characters';
    return null;
  };

  const handleSave = async e => {
    e.preventDefault();
    const err = validate(); if (err) return setError(err);
    setSaving(true); setError('');
    try {
      if (modal === 'add') {
        await api('/students', { method:'POST', body: JSON.stringify(form) });
      } else {
        await api(`/students/${selected.id}`, { method:'PUT', body: JSON.stringify({name:form.name,email:form.email}) });
      }
      closeModal(); fetch$(search);
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async id => {
    if (!confirm('Delete this student? This cannot be undone.')) return;
    await api(`/students/${id}`, { method:'DELETE' });
    setStudents(s => s.filter(x => x.id !== id));
  };

  const set = k => e => setForm({...form,[k]:e.target.value});

  return (
    <div>
      <div className="page-header">
        <h1>Students</h1>
        <div className="page-actions">
          <button className="btn btn-success" onClick={() => exportToCSV(students,'students')}>⬇ CSV</button>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Student</button>
        </div>
      </div>

      <div className="search-bar">
        <input className="search-input" placeholder="Search by name or email…" value={search}
          onChange={e=>setSearch(e.target.value)} />
      </div>

      {loading ? <div className="loading">Loading…</div> : students.length === 0 ? <div className="empty">No students found.</div> : (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {students.map(s => (
                <tr key={s.id}>
                  <td>
                    {s.avatar ? <img src={`${API_BASE}${s.avatar}`} className="avatar-sm" alt="" /> : null}
                    {s.name}
                  </td>
                  <td>{s.email}</td>
                  <td>{new Date(s.created_at).toLocaleDateString()}</td>
                  <td style={{display:'flex',gap:'.5rem'}}>
                    <button className="btn btn-outline btn-sm" onClick={()=>openEdit(s)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(s.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title={modal==='add'?'Add Student':'Edit Student'} onClose={closeModal}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSave}>
            <div className="form-grid">
              <div className="form-group form-full">
                <label>Full Name</label>
                <input placeholder="Enter full name" value={form.name} onChange={set('name')} />
              </div>
              <div className="form-group form-full">
                <label>Email</label>
                <input type="email" placeholder="Enter email" value={form.email} onChange={set('email')} />
              </div>
              {modal==='add' && (
                <div className="form-group form-full">
                  <label>Password</label>
                  <input type="password" placeholder="Min 6 characters" value={form.password} onChange={set('password')} />
                </div>
              )}
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : modal==='add'?'Add Student':'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
