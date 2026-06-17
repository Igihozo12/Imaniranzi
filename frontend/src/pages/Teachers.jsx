import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { exportToCSV } from '../utils/export';
import Modal from '../components/Modal';
import '../components/Shared.css';

const emptyForm = { name:'', email:'', password:'' };

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetch$ = async (q='') => {
    setLoading(true);
    try { const d = await api(`/teachers${q?`?search=${q}`:''}`); setTeachers(d); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch$(search); }, [search]);

  const openAdd = () => { setForm(emptyForm); setError(''); setModal('add'); };
  const openEdit = t => { setSelected(t); setForm({name:t.name,email:t.email,password:''}); setError(''); setModal('edit'); };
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
        await api('/teachers', { method:'POST', body: JSON.stringify(form) });
      } else {
        await api(`/teachers/${selected.id}`, { method:'PUT', body: JSON.stringify({name:form.name,email:form.email}) });
      }
      closeModal(); fetch$(search);
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async id => {
    if (!confirm('Delete this teacher?')) return;
    await api(`/teachers/${id}`, { method:'DELETE' });
    setTeachers(t => t.filter(x => x.id !== id));
  };

  const set = k => e => setForm({...form,[k]:e.target.value});

  return (
    <div>
      <div className="page-header">
        <h1>Teachers</h1>
        <div className="page-actions">
          <button className="btn btn-success" onClick={() => exportToCSV(teachers,'teachers')}>⬇ CSV</button>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Teacher</button>
        </div>
      </div>

      <div className="search-bar">
        <input className="search-input" placeholder="Search by name or email…" value={search}
          onChange={e=>setSearch(e.target.value)} />
      </div>

      {loading ? <div className="loading">Loading…</div> : teachers.length === 0 ? <div className="empty">No teachers found.</div> : (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Name</th><th>Email</th><th>Joined</th><th>Actions</th></tr></thead>
            <tbody>
              {teachers.map(t => (
                <tr key={t.id}>
                  <td>👩‍🏫 {t.name}</td>
                  <td>{t.email}</td>
                  <td>{new Date(t.created_at).toLocaleDateString()}</td>
                  <td style={{display:'flex',gap:'.5rem'}}>
                    <button className="btn btn-outline btn-sm" onClick={()=>openEdit(t)}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(t.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title={modal==='add'?'Add Teacher':'Edit Teacher'} onClose={closeModal}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSave}>
            <div className="form-grid">
              <div className="form-group form-full"><label>Full Name</label>
                <input placeholder="Enter full name" value={form.name} onChange={set('name')} /></div>
              <div className="form-group form-full"><label>Email</label>
                <input type="email" placeholder="Enter email" value={form.email} onChange={set('email')} /></div>
              {modal==='add' && <div className="form-group form-full"><label>Password</label>
                <input type="password" placeholder="Min 6 characters" value={form.password} onChange={set('password')} /></div>}
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving…' : modal==='add'?'Add Teacher':'Save Changes'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
