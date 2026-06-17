const bcrypt = require('bcryptjs');
const db = require('../models/db');

exports.getAll = async (req,res) => {
  const {search}=req.query;
  let q="SELECT id,name,email,avatar,created_at FROM users WHERE role='student'",p=[];
  if(search){q+=' AND (name LIKE ? OR email LIKE ?)';p.push(`%${search}%`,`%${search}%`);}
  q+=' ORDER BY created_at DESC';
  const [rows]=await db.query(q,p); res.json(rows);
};
exports.getOne = async (req,res) => {
  const [r]=await db.query("SELECT id,name,email,avatar,created_at FROM users WHERE id=? AND role='student'",[req.params.id]);
  if(!r.length) return res.status(404).json({message:'Student not found'}); res.json(r[0]);
};
exports.create = async (req,res) => {
  const {name,email,password}=req.body;
  if(!name||!email) return res.status(400).json({message:'Name and email required'});
  try {
    const [ex]=await db.query('SELECT id FROM users WHERE email=?',[email]);
    if(ex.length) return res.status(400).json({message:'Email already in use'});
    const hashed=await bcrypt.hash(password||'student123',12);
    const [r]=await db.query("INSERT INTO users (name,email,password,role) VALUES (?,?,?,'student')",[name,email,hashed]);
    res.status(201).json({id:r.insertId,name,email,role:'student'});
  } catch(e){res.status(500).json({message:e.message});}
};
exports.update = async (req,res) => {
  const {name,email}=req.body;
  if(!name||!email) return res.status(400).json({message:'Name and email required'});
  await db.query('UPDATE users SET name=?,email=? WHERE id=?',[name,email,req.params.id]);
  res.json({message:'Updated'});
};
exports.remove = async (req,res) => {
  await db.query('DELETE FROM users WHERE id=?',[req.params.id]); res.json({message:'Deleted'});
};
