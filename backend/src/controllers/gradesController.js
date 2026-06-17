const db = require('../models/db');

exports.getAll = async (req,res) => {
  const {search}=req.query;
  let q=`SELECT g.*,u.name as student_name,c.name as class_name,c.subject FROM grades g JOIN users u ON g.student_id=u.id JOIN classes c ON g.class_id=c.id`,p=[];
  if(search){q+=' WHERE u.name LIKE ? OR c.name LIKE ? OR g.assignment_name LIKE ?';p.push(`%${search}%`,`%${search}%`,`%${search}%`);}
  q+=' ORDER BY g.created_at DESC';
  const [rows]=await db.query(q,p); res.json(rows);
};
exports.getByStudent = async (req,res) => {
  const [rows]=await db.query(`SELECT g.*,c.name as class_name,c.subject FROM grades g JOIN classes c ON g.class_id=c.id WHERE g.student_id=? ORDER BY g.created_at DESC`,[req.params.studentId]);
  res.json(rows);
};
exports.create = async (req,res) => {
  const {student_id,class_id,assignment_name,score,max_score}=req.body;
  if(!student_id||!class_id||!assignment_name||score==null) return res.status(400).json({message:'All fields required'});
  const [r]=await db.query('INSERT INTO grades (student_id,class_id,assignment_name,score,max_score) VALUES (?,?,?,?,?)',[student_id,class_id,assignment_name,score,max_score||100]);
  res.status(201).json({id:r.insertId,message:'Grade recorded'});
};
exports.update = async (req,res) => {
  const {score,assignment_name,max_score}=req.body;
  if(score==null||!assignment_name) return res.status(400).json({message:'score and assignment_name required'});
  await db.query('UPDATE grades SET score=?,assignment_name=?,max_score=? WHERE id=?',[score,assignment_name,max_score||100,req.params.id]);
  res.json({message:'Updated'});
};
exports.remove = async (req,res) => {
  await db.query('DELETE FROM grades WHERE id=?',[req.params.id]); res.json({message:'Deleted'});
};
