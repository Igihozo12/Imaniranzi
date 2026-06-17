const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const nodemailer = require('nodemailer');
const { validationResult } = require('express-validator');
const db = require('../models/db');

const sign = (u) => jwt.sign({ id:u.id, role:u.role, email:u.email, name:u.name }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN||'7d' });

exports.register = async (req, res) => {
  const errs = validationResult(req);
  if (!errs.isEmpty()) return res.status(400).json({ errors: errs.array() });
  const { name, email, password, role } = req.body;
  try {
    const [ex] = await db.query('SELECT id FROM users WHERE email=?', [email]);
    if (ex.length) return res.status(400).json({ message: 'Email already in use' });
    const hashed = await bcrypt.hash(password, 12);
    const safeRole = ['admin','teacher','student'].includes(role) ? role : 'student';
    const [r] = await db.query('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)', [name,email,hashed,safeRole]);
    const user = { id:r.insertId, name, email, role:safeRole };
    res.status(201).json({ token: sign(user), user });
  } catch(e) { res.status(500).json({ message: e.message }); }
};

exports.login = async (req, res) => {
  const errs = validationResult(req);
  if (!errs.isEmpty()) return res.status(400).json({ errors: errs.array() });
  const { email, password } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email=?', [email]);
    if (!rows.length) return res.status(401).json({ message: 'Invalid email or password' });
    const u = rows[0];
    if (!await bcrypt.compare(password, u.password)) return res.status(401).json({ message: 'Invalid email or password' });
    res.json({ token: sign(u), user: { id:u.id, name:u.name, email:u.email, role:u.role, avatar:u.avatar } });
  } catch(e) { res.status(500).json({ message: e.message }); }
};

exports.getMe = async (req, res) => {
  const [r] = await db.query('SELECT id,name,email,role,avatar,created_at FROM users WHERE id=?', [req.user.id]);
  if (!r.length) return res.status(404).json({ message: 'Not found' });
  res.json(r[0]);
};

exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email required' });
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE email=?', [email]);
    if (!rows.length) return res.status(404).json({ message: 'No account with that email' });
    const token = uuidv4();
    const exp = new Date(Date.now()+3600000);
    await db.query('UPDATE users SET reset_token=?,reset_token_expires=? WHERE email=?', [token,exp,email]);
    const t = nodemailer.createTransport({ host:process.env.EMAIL_HOST, port:process.env.EMAIL_PORT, secure:false, auth:{ user:process.env.EMAIL_USER, pass:process.env.EMAIL_PASS }});
    await t.sendMail({ from:`"EduTrack" <${process.env.EMAIL_USER}>`, to:email, subject:'EduTrack Password Reset',
      html:`<div style="font-family:sans-serif;max-width:480px;margin:auto"><h2>🏫 EduTrack</h2><p>Reset your password:</p><a href="${process.env.CLIENT_URL}/reset-password/${token}" style="display:inline-block;padding:12px 24px;background:#6366f1;color:#fff;border-radius:8px;text-decoration:none;font-weight:600">Reset Password</a><p style="color:#888;margin-top:12px">Expires in 1 hour. Ignore if not requested.</p></div>`
    });
    res.json({ message: 'Reset email sent. Check your inbox.' });
  } catch(e) { res.status(500).json({ message: 'Failed to send email: '+e.message }); }
};

exports.resetPassword = async (req, res) => {
  const { token, password } = req.body;
  if (!token||!password) return res.status(400).json({ message: 'Token and password required' });
  if (password.length<6) return res.status(400).json({ message: 'Password min 6 characters' });
  const [rows] = await db.query('SELECT * FROM users WHERE reset_token=? AND reset_token_expires>NOW()', [token]);
  if (!rows.length) return res.status(400).json({ message: 'Invalid or expired link' });
  const hashed = await bcrypt.hash(password, 12);
  await db.query('UPDATE users SET password=?,reset_token=NULL,reset_token_expires=NULL WHERE id=?', [hashed, rows[0].id]);
  res.json({ message: 'Password reset. You can now log in.' });
};

exports.uploadAvatar = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  const url = `/uploads/${req.file.filename}`;
  await db.query('UPDATE users SET avatar=? WHERE id=?', [url, req.user.id]);
  res.json({ avatar: url });
};

exports.updateProfile = async (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ message: 'Name required' });
  await db.query('UPDATE users SET name=? WHERE id=?', [name, req.user.id]);
  res.json({ message: 'Profile updated' });
};
