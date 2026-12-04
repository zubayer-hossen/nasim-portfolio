import { Router } from 'express';
import Content from '../models/Content.js';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();
const allowedKeys = new Set([
  'settings', 'hero', 'slides', 'about', 'education', 'skills', 'projects',
  'gallery', 'experience', 'achievements', 'testimonials', 'services'
]);

router.get('/', asyncHandler(async (_req, res) => {
  const docs = await Content.find().lean();
  res.set('Cache-Control', 'no-store');
  res.json(Object.fromEntries(docs.map(({ key, value }) => [key, value])));
}));

router.get('/:key', asyncHandler(async (req, res) => {
  if (!allowedKeys.has(req.params.key)) {
    return res.status(404).json({ message: 'Unknown content section.' });
  }
  const doc = await Content.findOne({ key: req.params.key }).lean();
  if (!doc) return res.status(404).json({ message: 'Content not found.' });
  res.set('Cache-Control', 'no-store');
  res.json(doc.value);
}));

router.put('/:key', protect, asyncHandler(async (req, res) => {
  const { key } = req.params;
  if (!allowedKeys.has(key)) {
    return res.status(404).json({ message: 'Unknown content section. Nothing was saved.' });
  }
  if (!Object.prototype.hasOwnProperty.call(req.body || {}, 'value')) {
    return res.status(400).json({ message: 'Missing content value. Please try saving again.' });
  }
  if (req.body.value === undefined) {
    return res.status(400).json({ message: 'Content value cannot be undefined.' });
  }

  // Replace the complete Mixed value atomically, then read it back so the CMS
  // only reports success after MongoDB has acknowledged the write.
  await Content.updateOne(
    { key },
    { $set: { value: req.body.value } },
    { upsert: true, runValidators: true }
  );
  const saved = await Content.findOne({ key }).lean();
  if (!saved) throw new Error(`MongoDB did not return the saved '${key}' content.`);

  res.set('Cache-Control', 'no-store');
  res.status(200).json({
    success: true,
    key: saved.key,
    value: saved.value,
    message: 'Changes saved to the database successfully.'
  });
}));

export default router;
