import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { exportToCSV } from '../utils/export';
import Modal from '../components/Modal';
import '../components/Shared.css';

const emptyForm = { student_id:'', class_id:'', assignment_name:'', score:'', max_score:'100' };

export default function Grades() {
  const [grades, setGrades] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchGrades = async (q='') => {
    setLoading(true);
    try { const d = await api(`/grades${q?`?search=${q}`:''}`); setGrades(d); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchGrades(search);
    api('/students').then(setStudents).catch(()=>{});
    api('/classes').then(setClasses).catch(()=>{});
  }, [search]);

  const openAdd = () => { setForm(emptyForm); setError(''); setModal('add'); };
  const openEdit = g => {
    setSelected(g);
    setForm({ student_id:g.student_id, class_id:g.class_id, assignment_name:g.assignment_name, score:g.score, max_score:g.max_score });
    setError(''); setModal('edit');
  };
  const closeModal = () => { setModal(null); setSelected(null); };

  const validate = () => {
    if (!form.student_id) return 'Select a student';
    if (!form.class_id) return 'Select a class';
    if (!form.assignment_name.trim()) return 'Assignment name required';
    if (form.score === '' || isNaN(form.score)) return 'Valid score required';
    if (Number(form.score) < 0 || Number(form.score) > Number(form.max_score)) return `Score must be 0–${form.max_score}`;
    return null;
  };

  const handleSave = async e => {
    e.preventDefault();
    const err = validate(); if (err) return setError(err);
    setSaving(true); setError('');
    try {
      const body = { ...form, score: Number(form.score), max_score: Number(form.max_score) };
      if (modal === 'add') await api('/grades', { method:'POST', body: JSON.stringify(body) });
      else await api(`/grades/${selected.id}`, { method:'PUT', body: JSON.stringify(body) });
      closeModal(); fetchGrades(search);
    } catch(e) { setError(e.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async id => {
    if (!confirm('Delete this grade?')) return;
    await api(`/grades/${id}`, { method:'DELETE' });
    setGrades(g => g.filter(x => x.id !== id));
  };

  const set = k => e => setForm({...form,[k]:e.target.value});
  const pct = g => Math.round(g.score / g.max_score * 100);
  const grade = p => p >= 90 ? 'A' : p >= 80 ? 'B' : p >= 70 ? 'C' : p >= 60 ? 'D' : 'F';
  const badgeClass = p => p >= 70 ? 'badge-green' : p >= 50 ? 'badge-yellow' : 'badge-red';

  return (
    <div>
      <div className="page-header">
        <h1>Grades</h1>
        <div className="page-actions">
          <button className="btn btn-success" onClick={() => exportToCSV(grades,'grades')}>⬇ CSV</button>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Grade</button>
        </div>
      </div>

      <div className="search-bar">
        <input className="search-input" placeholder="Search by student, class, or assignment…"
          value={search} onChange={e=>setSearch(e.target.value)} />
      </div>

      {loading ? <div className="loading">Loading…</div> : grades.length === 0 ? <div className="empty">No grades found.</div> : (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Student</th><th>Subject</th><th>Assignment</th><th>Score</th><th>Grade</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {grades.map(g => {
                const p = pct(g);
                return (
                  <tr key={g.id}>
                    <td>{g.student_name}</td>
                    <td><span className="badge badge-blue">{g.subject}</span></td>
                    <td>{g.assignment_name}</td>
                    <td>{g.score}/{g.max_score}</td>
                    <td><span className={`badge ${badgeClass(p)}`}>{grade(p)} ({p}%)</span></td>
                    <td>{new Date(g.created_at).toLocaleDateString()}</td>
                    <td style={{display:'flex',gap:'.4rem'}}>
                      <button className="btn btn-outline btn-sm" onClick={()=>openEdit(g)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(g.id)}>Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <Modal title={modal==='add'?'Record Grade':'Edit Grade'} onClose={closeModal}>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSave}>
            <div className="form-grid">
              <div className="form-group"><label>Student</label>
                <select value={form.student_id} onChange={set('student_id')}>
                  <option value="">Select student…</option>
                  {students.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Class</label>
                <select value={form.class_id} onChange={set('class_id')}>
                  <option value="">Select class…</option>
                  {classes.map(c=><option key={c.id} value={c.id}>{c.name} — {c.subject}</option>)}
                </select>
              </div>
              <div className="form-group form-full"><label>Assignment Name</label>
                <input placeholder="e.g. Midterm Exam" value={form.assignment_name} onChange={set('assignment_name')} />
              </div>
              <div className="form-group"><label>Score</label>
                <input type="number" min="0" placeholder="Score" value={form.score} onChange={set('score')} />
              </div>
              <div className="form-group"><label>Max Score</label>
                <input type="number" min="1" placeholder="100" value={form.max_score} onChange={set('max_score')} />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={closeModal}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Saving…':modal==='add'?'Record Grade':'Save'}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
