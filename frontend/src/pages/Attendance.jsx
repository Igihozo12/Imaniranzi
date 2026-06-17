import { useEffect, useState } from 'react';
import { api } from '../utils/api';
import { exportToCSV } from '../utils/export';
import '../components/Shared.css';

export default function Attendance() {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState({});
  const [existing, setExisting] = useState([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api('/classes').then(setClasses).catch(()=>{});
  }, []);

  useEffect(() => {
    if (!selectedClass) { setStudents([]); setAttendance({}); return; }
    api(`/classes/${selectedClass}/students`).then(s => {
      setStudents(s);
      const init = {};
      s.forEach(st => { init[st.id] = 'present'; });
      setAttendance(init);
    }).catch(()=>{});
    if (date) loadExisting();
  }, [selectedClass]);

  useEffect(() => { if (selectedClass && date) loadExisting(); }, [date]);

  const loadExisting = async () => {
    if (!selectedClass || !date) return;
    try {
      const data = await api(`/attendance/class/${selectedClass}?date=${date}`);
      setExisting(data);
      if (data.length) {
        const map = {};
        data.forEach(r => { map[r.student_id] = r.status; });
        setAttendance(prev => ({ ...prev, ...map }));
      }
    } catch {}
  };

  const handleSave = async () => {
    if (!selectedClass || !date || !students.length) return;
    setSaving(true); setMsg('');
    try {
      const records = students.map(s => ({ student_id: s.id, class_id: Number(selectedClass), date, status: attendance[s.id] || 'present' }));
      await api('/attendance/bulk', { method:'POST', body: JSON.stringify({ records }) });
      setMsg('Attendance saved successfully!');
      setTimeout(() => setMsg(''), 3000);
    } catch(e) { setMsg('Error: ' + e.message); }
    finally { setSaving(false); }
  };

  const setStatus = (studentId, status) => setAttendance(a => ({ ...a, [studentId]: status }));

  const statusOptions = ['present','absent','late'];
  const statusColors = { present:'badge-green', absent:'badge-red', late:'badge-yellow' };

  const exportData = students.map(s => ({
    name: s.name, email: s.email, date, status: attendance[s.id] || 'present'
  }));

  const summary = statusOptions.map(s => ({ status: s, count: students.filter(st => (attendance[st.id]||'present') === s).length }));

  return (
    <div>
      <div className="page-header">
        <h1>Attendance</h1>
        <div className="page-actions">
          <button className="btn btn-success" onClick={() => exportToCSV(exportData,'attendance')}>⬇ CSV</button>
        </div>
      </div>

      <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'12px',padding:'1.25rem',marginBottom:'1.5rem'}}>
        <div style={{display:'flex',gap:'1rem',flexWrap:'wrap',alignItems:'flex-end'}}>
          <div className="form-group" style={{flex:1,minWidth:'200px'}}>
            <label>Select Class</label>
            <select value={selectedClass} onChange={e=>setSelectedClass(e.target.value)}>
              <option value="">Choose a class…</option>
              {classes.map(c=><option key={c.id} value={c.id}>{c.name} — {c.subject}</option>)}
            </select>
          </div>
          <div className="form-group" style={{flex:1,minWidth:'160px'}}>
            <label>Date</label>
            <input type="date" value={date} onChange={e=>setDate(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving||!selectedClass||!students.length}>
            {saving ? 'Saving…' : '💾 Save Attendance'}
          </button>
        </div>
        {msg && <div className={`alert ${msg.startsWith('Error')?'alert-error':'alert-success'}`} style={{marginTop:'1rem',marginBottom:0}}>{msg}</div>}
      </div>

      {selectedClass && students.length > 0 && (
        <>
          <div style={{display:'flex',gap:'1rem',marginBottom:'1.25rem',flexWrap:'wrap'}}>
            {summary.map(s=>(
              <div key={s.status} style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'10px',padding:'.75rem 1.25rem',display:'flex',alignItems:'center',gap:'.5rem'}}>
                <span className={`badge ${statusColors[s.status]}`}>{s.count}</span>
                <span style={{textTransform:'capitalize',fontSize:'.9rem',fontWeight:500}}>{s.status}</span>
              </div>
            ))}
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead><tr><th>Student</th><th>Email</th><th>Status</th></tr></thead>
              <tbody>
                {students.map(s=>(
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.email}</td>
                    <td>
                      <div style={{display:'flex',gap:'.4rem'}}>
                        {statusOptions.map(opt=>(
                          <button key={opt} onClick={()=>setStatus(s.id,opt)}
                            className={`btn btn-sm ${attendance[s.id]===opt?opt==='present'?'btn-success':opt==='absent'?'btn-danger':'btn-primary':'btn-outline'}`}
                            style={{textTransform:'capitalize'}}>
                            {opt}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {selectedClass && students.length === 0 && (
        <div className="empty">No students enrolled in this class. Enroll students from the Classes page.</div>
      )}
      {!selectedClass && (
        <div className="empty">Select a class and date to take attendance.</div>
      )}
    </div>
  );
}
