const db = require('../models/db');

exports.getAll = async (req,res) => {
  const [rows]=await db.query(`SELECT c.*,u.name as teacher_name,COUNT(DISTINCT e.student_id) as student_count
    FROM classes c LEFT JOIN users u ON c.teacher_id=u.id LEFT JOIN enrollments e ON c.id=e.class_id
    GROUP BY c.id ORDER BY c.created_at DESC`);
  res.json(rows);
};
exports.getOne = async (req,res) => {
  const [r]=await db.query('SELECT c.*,u.name as teacher_name FROM classes c LEFT JOIN users u ON c.teacher_id=u.id WHERE c.id=?',[req.params.id]);
  if(!r.length) return res.status(404).json({message:'Not found'}); res.json(r[0]);
};
exports.create = async (req,res) => {
  const {name,subject,teacher_id,schedule}=req.body;
  if(!name||!subject) return res.status(400).json({message:'Name and subject required'});
  const [r]=await db.query('INSERT INTO classes (name,subject,teacher_id,schedule) VALUES (?,?,?,?)',[name,subject,teacher_id||null,schedule||null]);
  res.status(201).json({id:r.insertId,name,subject});
};
exports.update = async (req,res) => {
  const {name,subject,teacher_id,schedule}=req.body;
  if(!name||!subject) return res.status(400).json({message:'Name and subject required'});
  await db.query('UPDATE classes SET name=?,subject=?,teacher_id=?,schedule=? WHERE id=?',[name,subject,teacher_id||null,schedule||null,req.params.id]);
  res.json({message:'Updated'});
};
exports.remove = async (req,res) => {
  await db.query('DELETE FROM classes WHERE id=?',[req.params.id]); res.json({message:'Deleted'});
};
exports.enroll = async (req,res) => {
  const {student_id}=req.body;
  if(!student_id) return res.status(400).json({message:'student_id required'});
  try { await db.query('INSERT INTO enrollments (student_id,class_id) VALUES (?,?)',[student_id,req.params.id]); res.status(201).json({message:'Enrolled'}); }
  catch { res.status(400).json({message:'Already enrolled or invalid IDs'}); }
};
exports.getStudents = async (req,res) => {
  const [rows]=await db.query('SELECT u.id,u.name,u.email,u.avatar,e.enrolled_at FROM enrollments e JOIN users u ON e.student_id=u.id WHERE e.class_id=?',[req.params.id]);
  res.json(rows);
};
exports.unenroll = async (req,res) => {
  await db.query('DELETE FROM enrollments WHERE class_id=? AND student_id=?',[req.params.id,req.params.studentId]);
  res.json({message:'Unenrolled'});
};
