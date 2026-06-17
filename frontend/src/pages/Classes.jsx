import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { exportToCSV } from '../utils/export';
import Modal from '../components/Modal';
import '../components/Shared.css';

const emptyForm = { name:'', subject:'', teacher_id:'', schedule:'' };

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // 'add'|'edit'|'enroll'
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [enrollId, setEnrollId] = useState('');
  const [classStudents, setClassStudents] = useState([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchClasses = async () => {
    setLoading(true);
    try { const d = await api('/classes'); setClasses(d); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchClasses();
    api('/teachers').then(setTeachers).catch(()=>{});
    api('/students').then(setStudents).catch(()=>{});
  }, []);

  const openAdd = () => { setForm(emptyForm); setError(''); setModal('add'); };
  const openEdit = c => { setSelected(c); setForm({name:c.name,subject:c.subject,teacher_id:c.teacher_id||'',schedule:c.schedule||''}); setError(''); setModal('edit'); };
  const openEnroll = async c => {
    setSelected(c); setError(''); setEnrollId('');
    const d = await api(`/classes/${c.id}/students`); setClassStudents(d);
    setModal('enroll');
  };
  const closeModal = () => { setModal(null); setSelected(null); };

  const handleSave = async e => {
    e.preventDefault();
    if (!form.name || !form.subject) return setError('Name and subject required');
    setSaving(true); setError('');
    try {
      if (modal === 'add') await api('/classes', { method:'POST', body: JSON.stringify(form) });
      else await api(`/classes/${selected.id}`, { method:'PUT', body: JSON.stringify(form) });
      closeModal(); fetchClasses();
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async id => {
    if (!confirm('Delete this class?')) return;
    await api(`/classes/${id}`, { method:'DELETE' });
    setClasses(c => c.filter(x => x.id !== id));
  };

  const handleEnroll = async e => {
    e.preventDefault();
    if (!enrollId) return setError('Select a student');
    setSaving(true); setError('');
    try {
      await api(`/classes/${selected.id}/enroll`, { method:'POST', body: JSON.stringify({student_id:enrollId}) });
      const d = await api(`/classes/${selected.id}/students`); setClassStudents(d);
      setEnrollId('');
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleUnenroll = async studentId => {
    await api(`/classes/${selected.id}/enroll/${studentId}`, { method:'DELETE' });
    setClassStudents(c => c.filter(x => x.id !== studentId));
  };

  const set = k => e => setForm({...form,[k]:e.target.value});
  const enrolledIds = new Set(classStudents.map(s => s.id));
  const available = students.filter(s => !enrolledIds.has(s.id));

  return (
    <div>
      <div className="page-header">
        <h1>Classes</h1>
        <div className="page-actions">
          <button className="btn btn-success" onClick={() => exportToCSV(classes,'classes')}>⬇ CSV</button>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Class</button>
        </div>
      </div>

      {loading ? <div className="loading">Loading…</div> : classes.length === 0 ? <div className="empty">No classes yet.</div> : (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Class</th><th>Subject</th><th>Teacher</th><th>Schedule</th><th>Students</th><th>Actions</th></tr></thead>
            <tbody>
              {classes.map(c => (
                <tr key={c.id}>
                  <td><strong>{c.name}</strong></td>
                  <td><span className="badge badge-blue">{c.subject}</span></td>
                  <td>{c.teacher_name || <span style={{color:'var(--muted)'}}>Unassigned</span>}</td>
                  <td>{c.schedule || '—'}</td>
                  <td><span className="badge badge-green">{c.student_count}</span></td>
                  <td style={{display:'flex',gap:'.4rem',flexWrap:'wrap'}}>
                    <button className="btn btn-outline btn-sm" onClick={()=>openEdit(c)}>Edit</button>
                    <button className="btn btn-primary btn-sm" onClick={()=>openEnroll(c)}>Enroll</button>
                    <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(c.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal==='add'?'Add Class':'Edit Class'} onClose={closeModal}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSave}>
            <div className="form-grid">
              <div className="form-group"><label>Class Name</label><input placeholder="e.g. Form 4A" value={form.name} onChange={set('name')} /></div>
              <div className="form-group"><label>Subject</label><input placeholder="e.g. Mathematics" value={form.subject} onChange={set('subject')} /></div>
              <div className="form-group"><label>Teacher</label>
                <select value={form.teacher_id} onChange={set('teacher_id')}>
                  <option value="">— Unassigned —</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Schedule</label><input placeholder="e.g. Mon/Wed 9am" value={form.schedule} onChange={set('schedule')} /></div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Saving…':modal==='add'?'Add Class':'Save'}</button>
            </div>
          </form>
        </Modal>
      )}

      {modal === 'enroll' && selected && (
        <Modal title={`Enroll Students — ${selected.name}`} onClose={closeModal}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleEnroll} style={{display:'flex',gap:'.5rem',marginBottom:'1rem'}}>
            <select value={enrollId} onChange={e=>setEnrollId(e.target.value)} style={{flex:1,padding:'.6rem',borderRadius:'8px',border:'1.5px solid var(--border)',background:'var(--bg)',color:'var(--text)'}}>
              <option value="">Select student to enroll…</option>
              {available.map(s => <option key={s.id} value={s.id}>{s.name} — {s.email}</option>)}
            </select>
            <button type="submit" className="btn btn-primary" disabled={saving}>Enroll</button>
          </form>
          <div style={{maxHeight:'260px',overflowY:'auto'}}>
            {classStudents.length === 0 ? <div className="empty">No enrolled students yet.</div> : (
              <table className="data-table">
                <thead><tr><th>Name</th><th>Email</th><th>Action</th></tr></thead>
                <tbody>
                  {classStudents.map(s => (
                    <tr key={s.id}>
                      <td>{s.name}</td><td>{s.email}</td>
                      <td><button className="btn btn-danger btn-sm" onClick={()=>handleUnenroll(s.id)}>Remove</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
