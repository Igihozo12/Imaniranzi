const router = require('express').Router();
const {protect,authorize}=require('../middleware/auth');
const db=require('../models/db');
router.use(protect);
router.get('/class/:classId',async(req,res)=>{
  const{date}=req.query;let q=`SELECT a.*,u.name as student_name FROM attendance a JOIN users u ON a.student_id=u.id WHERE a.class_id=?`,p=[req.params.classId];
  if(date){q+=' AND a.date=?';p.push(date);}q+=' ORDER BY a.date DESC,u.name';
  const[rows]=await db.query(q,p);res.json(rows);
});
router.get('/student/:studentId',async(req,res)=>{
  const[rows]=await db.query(`SELECT a.*,c.name as class_name,c.subject FROM attendance a JOIN classes c ON a.class_id=c.id WHERE a.student_id=? ORDER BY a.date DESC`,[req.params.studentId]);
  res.json(rows);
});
router.post('/',authorize('admin','teacher'),async(req,res)=>{
  const{student_id,class_id,date,status}=req.body;
  if(!student_id||!class_id||!date) return res.status(400).json({message:'All fields required'});
  await db.query(`INSERT INTO attendance (student_id,class_id,date,status) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE status=?`,[student_id,class_id,date,status||'present',status||'present']);
  res.status(201).json({message:'Recorded'});
});
router.post('/bulk',authorize('admin','teacher'),async(req,res)=>{
  const{records}=req.body;
  if(!records?.length) return res.status(400).json({message:'records array required'});
  for(const r of records) await db.query(`INSERT INTO attendance (student_id,class_id,date,status) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE status=?`,[r.student_id,r.class_id,r.date,r.status||'present',r.status||'present']);
  res.json({message:`${records.length} records saved`});
});
module.exports=router;
