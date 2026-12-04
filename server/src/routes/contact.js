import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import Message from '../models/Message.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
const contactLimit = rateLimit({ windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false });
router.post('/', contactLimit, asyncHandler(async (req, res) => {
  const { name, email, subject, message, website } = req.body;
  if (website) return res.status(400).json({ message: 'Invalid submission' }); // honeypot
  if (!name?.trim() || !/^\S+@\S+\.\S+$/.test(email || '') || !message?.trim()) {
    return res.status(400).json({ message: 'Please provide a valid name, email and message.' });
  }
  const saved = await Message.create({ name, email, subject, message });
  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'accept': 'application/json', 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({
        sender: { name: process.env.BREVO_SENDER_NAME, email: process.env.BREVO_SENDER_EMAIL },
        to: [{ email: process.env.CONTACT_RECEIVER_EMAIL || process.env.BREVO_SENDER_EMAIL }],
        replyTo: { email, name },
        subject: `Portfolio contact: ${subject || 'New message'}`,
        htmlContent: `<h2>New portfolio message</h2><p><b>From:</b> ${escapeHtml(name)} (${escapeHtml(email)})</p><p><b>Subject:</b> ${escapeHtml(subject || 'Portfolio enquiry')}</p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`
      })
    });
    if (!response.ok) console.error('Brevo error:', await response.text());
  } catch (error) { console.error('Brevo request failed:', error.message); }
  res.status(201).json({ message: 'Thank you! Your message has been received.', id: saved._id });
}));
router.get('/', protect, asyncHandler(async (_req, res) => res.json(await Message.find().sort({ createdAt: -1 }).limit(200))));
router.patch('/:id/read', protect, asyncHandler(async (req, res) => {
  const item = await Message.findByIdAndUpdate(req.params.id, { read: true }, { new: true });
  if (!item) return res.status(404).json({ message: 'Message not found' });
  res.json(item);
}));
function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
export default router;
