import { Router } from 'express';
import { v2 as cloudinary } from 'cloudinary';
import { protect } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const router = Router();
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});
router.post('/', protect, asyncHandler(async (req, res) => {
  const { dataUrl, folder = 'nasim-portfolio' } = req.body;
  if (!dataUrl || !/^data:image\/(png|jpe?g|webp|gif);base64,/.test(dataUrl)) {
    return res.status(400).json({ message: 'Please provide a valid image (PNG, JPG, WEBP or GIF).' });
  }
  if (dataUrl.length > 12 * 1024 * 1024) return res.status(413).json({ message: 'Image is too large. Maximum upload is approximately 9 MB.' });
  const result = await cloudinary.uploader.upload(dataUrl, { folder: `nasim-portfolio/${folder}`, resource_type: 'image' });
  res.status(201).json({ url: result.secure_url, publicId: result.public_id, width: result.width, height: result.height });
}));
export default router;
