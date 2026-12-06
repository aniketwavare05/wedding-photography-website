require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const { getUploadsDir } = require('./config/cloudinary');
const { ensureSeeded } = require('./seed/seedData');

const authRoutes = require('./routes/authRoutes');
const publicRoutes = require('./routes/publicRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const contactRoutes = require('./routes/contactRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = Number(process.env.PORT || 5000);

// Required behind Vercel / reverse proxies so express-rate-limit reads X-Forwarded-For safely
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (process.env.NODE_ENV !== 'production') return callback(null, true);

      const allowedOrigins = [
        process.env.CLIENT_URL,
        process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
        process.env.VERCEL_PROJECT_PRODUCTION_URL
          ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
          : null
      ].filter(Boolean);

      if (allowedOrigins.includes(origin) || /\.vercel\.app$/i.test(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true
  })
);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api', apiLimiter);

// Serve local uploaded media when running outside read-only serverless
app.use('/uploads', express.static(getUploadsDir()));

// Cached one-time seed promise per warm serverless instance
let seedPromise = null;
async function initializeAppServices() {
  await connectDB();
  if (!seedPromise) {
    seedPromise = ensureSeeded().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}

// Health check (does not crash if DB is unconfigured, reports connection status clearly)
app.get('/api/health', async (req, res) => {
  let dbState = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  let dbError = null;
  if (dbState !== 'connected') {
    try {
      await connectDB();
      dbState = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    } catch (err) {
      dbError = err.message;
    }
  }
  res.json({
    status: 'ok',
    brand: 'WIDELENSBY AMOL',
    database: dbState,
    ...(dbError ? { dbError } : {}),
    timestamp: new Date().toISOString()
  });
});

// Ensure MongoDB is connected and seeded before serving API routes
app.use('/api', async (req, res, next) => {
  try {
    await initializeAppServices();
    next();
  } catch (err) {
    console.error('Database initialization error:', err.message);
    res.status(503).json({
      message: 'Database connection unavailable. Please verify MONGODB_URI and network access.',
      details: process.env.NODE_ENV === 'production' ? undefined : err.message
    });
  }
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'Uploaded file exceeds the maximum allowed size limit.' });
  }
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'An unexpected server error occurred.'
  });
});

// Only bind a TCP port when executed directly (local dev / traditional Node host), never inside Vercel serverless
if (require.main === module && !process.env.VERCEL) {
  initializeAppServices()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`WIDELENSBY AMOL API running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}

module.exports = app;
