import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer, Legend } from 'recharts';
import { api } from '../utils/api';
import { exportToPDF } from '../utils/export';
import '../components/Shared.css';
import './Dashboard.css';

const COLORS = ['#22c55e', '#ef4444', '#f59e0b', '#6366f1'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/dashboard/stats').then(s => { setStats(s); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard…</div>;
  if (!stats) return <div className="empty">Failed to load dashboard.</div>;

  const statCards = [
    { label: 'Total Students', value: stats.students, icon: '👨‍🎓', color: '#6366f1' },
    { label: 'Total Teachers', value: stats.teachers, icon: '👩‍🏫', color: '#22c55e' },
    { label: 'Total Classes',  value: stats.classes,  icon: '📚', color: '#f59e0b' },
    { label: 'Grade Records',  value: stats.grades,   icon: '📝', color: '#ef4444' },
  ];

  return (
    <div id="dashboard-export">
      <div className="page-header">
        <h1>Dashboard</h1>
        <button className="btn btn-primary" onClick={() => exportToPDF('dashboard-export', 'edutrack-dashboard')}>
          📄 Export PDF
        </button>
      </div>

      <div className="stat-grid">
        {statCards.map(c => (
          <div key={c.label} className="stat-card" style={{'--accent':c.color}}>
            <div className="stat-icon">{c.icon}</div>
            <div className="stat-info">
              <div className="stat-value">{c.value}</div>
              <div className="stat-label">{c.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="charts-row">
        <div className="chart-card">
          <h2>Average Score by Subject</h2>
          {stats.gradesBySubject?.length ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={stats.gradesBySubject} margin={{top:5,right:10,left:0,bottom:5}}>
                <XAxis dataKey="subject" tick={{fontSize:12}} />
                <YAxis domain={[0,100]} tick={{fontSize:12}} />
                <Tooltip formatter={v=>`${v}%`} />
                <Bar dataKey="avg_score" fill="#6366f1" radius={[6,6,0,0]} name="Avg Score %" />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="empty">No grade data yet</div>}
        </div>

        <div className="chart-card">
          <h2>Attendance Overview</h2>
          {stats.attendanceStats?.length ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={stats.attendanceStats} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={90} label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`}>
                  {stats.attendanceStats.map((_,i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="empty">No attendance data yet</div>}
        </div>
      </div>

      {stats.recentGrades?.length > 0 && (
        <div className="chart-card" style={{marginTop:'1.5rem'}}>
          <h2>Recent Grades</h2>
          <div className="table-wrap" style={{marginTop:'.75rem'}}>
            <table className="data-table">
              <thead><tr><th>Student</th><th>Subject</th><th>Assignment</th><th>Score</th></tr></thead>
              <tbody>
                {stats.recentGrades.map(g => (
                  <tr key={g.id}>
                    <td>{g.student_name}</td>
                    <td>{g.subject}</td>
                    <td>{g.assignment_name}</td>
                    <td><span className={`badge ${g.score/g.max_score>=.7?'badge-green':'badge-red'}`}>
                      {g.score}/{g.max_score}
                    </span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
