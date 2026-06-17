const router = require('express').Router();
const {protect}=require('../middleware/auth');
const db=require('../models/db');
router.use(protect);
router.get('/stats',async(req,res)=>{
  try{
    const[[{students}]]=await db.query("SELECT COUNT(*) as students FROM users WHERE role='student'");
    const[[{teachers}]]=await db.query("SELECT COUNT(*) as teachers FROM users WHERE role='teacher'");
    const[[{classes}]]=await db.query('SELECT COUNT(*) as classes FROM classes');
    const[[{grades}]]=await db.query('SELECT COUNT(*) as grades FROM grades');
    const[gradesBySubject]=await db.query(`SELECT c.subject,ROUND(AVG(g.score/g.max_score*100),1) as avg_score,COUNT(*) as count FROM grades g JOIN classes c ON g.class_id=c.id GROUP BY c.subject`);
    const[attendanceStats]=await db.query(`SELECT status,COUNT(*) as count FROM attendance GROUP BY status`);
    const[recentGrades]=await db.query(`SELECT g.*,u.name as student_name,c.subject FROM grades g JOIN users u ON g.student_id=u.id JOIN classes c ON g.class_id=c.id ORDER BY g.created_at DESC LIMIT 5`);
    res.json({students,teachers,classes,grades,gradesBySubject,attendanceStats,recentGrades});
  }catch(e){res.status(500).json({message:e.message});}
});
module.exports=router;
