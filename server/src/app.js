import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import contentRoutes from './routes/content.js';
import contactRoutes from './routes/contact.js';
import uploadRoutes from './routes/upload.js';

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',').map(value => value.trim().replace(/\/$/, '')).filter(Boolean);

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    const normalizedOrigin = origin?.replace(/\/$/, '');
    if (!origin || allowedOrigins.includes(normalizedOrigin)) return callback(null, true);
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '14mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));

app.get('/api/health', (_req, res) => res.json({
  status: 'ok', service: 'Nasim Portfolio API', port: process.env.PORT || 5001,
  database: 'connected'
}));
app.use('/api/auth', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/upload', uploadRoutes);

app.use((_req, res) => res.status(404).json({ message: 'API endpoint not found.' }));

// Express 4 does not automatically forward rejected async route promises.
// This final handler also makes database and validation errors visible to the CMS.
app.use((error, _req, res, _next) => {
  console.error('[API error]', error);
  if (res.headersSent) return;
  const status = error.status || (error.name === 'ValidationError' ? 400 : 500);
  const message = status >= 500
    ? (process.env.NODE_ENV === 'production' ? 'Server could not complete the request. Check the backend logs.' : error.message)
    : error.message;
  res.status(status).json({ message: message || 'Server error.' });
});

export default app;
