import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { createHash, randomInt } from 'node:crypto';
import Admin from '../models/Admin.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false });
const resetLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 4, standardHeaders: true, legacyHeaders: false });
const hash = value => createHash('sha256').update(String(value)).digest('hex');

async function sendResetCode(email, code) {
  if (!process.env.BREVO_API_KEY || !process.env.BREVO_SENDER_EMAIL || !process.env.BREVO_SENDER_NAME) {
    throw new Error('Password recovery email is not configured. Add Brevo settings to the server environment.');
  }
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { accept: 'application/json', 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({
      sender: { name: process.env.BREVO_SENDER_NAME, email: process.env.BREVO_SENDER_EMAIL },
      to: [{ email }], subject: 'Nasim Portfolio — Password reset code',
      htmlContent: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:28px;color:#15213a"><h2>Password reset request</h2><p>Use this one-time code to reset your admin password:</p><div style="font-size:32px;font-weight:700;letter-spacing:8px;padding:18px;background:#f3f5fa;border-radius:10px;text-align:center">${code}</div><p>This code expires in 10 minutes. If you did not request this, you can ignore this email.</p></div>`
    })
  });
  if (!response.ok) throw new Error(`Brevo email error: ${await response.text()}`);
}

router.post('/login', loginLimit, asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const { password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
  const admin = await Admin.findOne({ email });
  if (!admin || !(await bcrypt.compare(password, admin.password))) return res.status(401).json({ message: 'Email or password is incorrect.' });
  const token = jwt.sign({ id: admin._id, email: admin.email }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
  res.json({ token, admin: { name: admin.name, email: admin.email } });
}));

router.post('/forgot-password', resetLimit, asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Please enter a valid admin email.' });
  const admin = await Admin.findOne({ email });
  // Do not reveal whether an email is registered.
  if (!admin) return res.json({ message: 'If this email belongs to an admin, a recovery code has been sent.' });
  const code = String(randomInt(100000, 1000000));
  admin.passwordResetCodeHash = hash(code);
  admin.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);
  await admin.save();
  try {
    await sendResetCode(admin.email, code);
  } catch (error) {
    admin.passwordResetCodeHash = null;
    admin.passwordResetExpires = null;
    await admin.save();
    console.error('Password recovery email failed:', error.message);
    return res.status(503).json({ message: 'Could not send recovery email. Check Brevo configuration and try again.' });
  }
  res.json({ message: 'A 6-digit recovery code has been sent to your admin email. It expires in 10 minutes.' });
}));

router.post('/reset-password', resetLimit, asyncHandler(async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const code = String(req.body.code || '').trim();
  const newPassword = String(req.body.newPassword || '');
  if (!/^\S+@\S+\.\S+$/.test(email) || !/^\d{6}$/.test(code)) return res.status(400).json({ message: 'Enter your email and the 6-digit recovery code.' });
  if (newPassword.length < 10) return res.status(400).json({ message: 'New password must be at least 10 characters.' });
  const admin = await Admin.findOne({ email });
  if (!admin || !admin.passwordResetCodeHash || !admin.passwordResetExpires || admin.passwordResetExpires.getTime() < Date.now() || hash(code) !== admin.passwordResetCodeHash) {
    return res.status(400).json({ message: 'The recovery code is invalid or expired. Request a new code.' });
  }
  admin.password = await bcrypt.hash(newPassword, 12);
  admin.passwordResetCodeHash = null;
  admin.passwordResetExpires = null;
  await admin.save();
  res.json({ message: 'Password reset successful. You can now sign in with your new password.' });
}));

router.get('/me', protect, asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.admin.id).select('name email');
  if (!admin) return res.status(404).json({ message: 'Admin not found' });
  res.json({ admin });
}));
router.put('/password', protect, asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 10) return res.status(400).json({ message: 'New password must be at least 10 characters' });
  const admin = await Admin.findById(req.admin.id);
  if (!admin || !(await bcrypt.compare(currentPassword, admin.password))) return res.status(400).json({ message: 'Current password is incorrect' });
  admin.password = await bcrypt.hash(newPassword, 12);
  await admin.save();
  res.json({ message: 'Password updated' });
}));
export default router;
