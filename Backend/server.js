// 1. Load environment variables IMMEDIATELY
require('dotenv').config(); 
const User = require('./models/User'); 

const bcrypt = require('bcryptjs');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const compression = require('compression');
const { publicCache } = require('./middleware/publicCache');

// 2. Import Routes
const inquiryRoutes = require('./routes/inquiryRoutes');
const authRoutes = require('./routes/authRoutes');
const styleRoutes = require('./routes/styleRoutes');
const productionRoutes = require('./routes/productionRoutes');
const eventRoutes = require('./routes/eventRoutes');
const classRoutes = require('./routes/classRoutes');
const financeRoutes = require('./routes/financeRoutes');
const dmtRoutes = require('./routes/dmtRoutes');
const guruRoutes = require('./routes/guruRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const signatureRoutes = require('./routes/signatureRoutes');
const galleryRoutes = require('./routes/galleryRoutes');
const testimonialRoutes = require('./routes/testimonialRoutes');
const mediaRoutes = require('./routes/mediaRoutes');

// 3. Initialize the Express App
const app = express();
const path = require('path');

app.disable('x-powered-by');
app.set('trust proxy', 1);

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  next();
});

// Lightweight in-memory rate limiter for auth endpoints (with cleanup & shared-Wi-Fi friendly keying)
const authRateMap = new Map();
const authRateLimiter = (req, res, next) => {
  const ip = req.ip || req.connection?.remoteAddress || 'unknown';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const key = email ? `${ip}:${email}` : ip;
  const maxRequests = email ? 15 : 150;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;

  if (authRateMap.size > 1000) {
    for (const [k, v] of authRateMap.entries()) {
      if (now > v.resetAt) authRateMap.delete(k);
    }
  }

  const entry = authRateMap.get(key);
  if (!entry || now > entry.resetAt) {
    authRateMap.set(key, { count: 1, resetAt: now + windowMs });
    return next();
  }
  entry.count += 1;
  if (entry.count > maxRequests) {
    return res.status(429).json({ message: 'Too many requests. Please try again later.' });
  }
  return next();
};

// 4. Middleware

const allowedOrigins = [
  "https://ruhdanceproductions.com",
  "https://www.ruhdanceproductions.com",
  "https://ruhdance.vercel.app",
  "https://ruh-dance-project.vercel.app",
  "https://frontend-mu-flax-66.vercel.app",
  "https://ruhdance.netlify.app",
  "http://localhost:3000"
];

if (process.env.CORS_ORIGIN) {
  process.env.CORS_ORIGIN.split(',')
    .map(origin => origin.trim())
    .filter(Boolean)
    .forEach(origin => {
      if (!allowedOrigins.includes(origin)) {
        allowedOrigins.push(origin);
      }
    });
}

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no Origin header (e.g. server-to-server, curl, health checks)
    if (!origin) {
      return callback(null, true);
    }
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  optionsSuccessStatus: 200
};

// Apply CORS before all routes so both normal responses and error responses include CORS headers
app.use(cors(corsOptions));
app.use(compression());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure uploads directory exists
const fs = require('fs');
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploaded files as static assets with caching
app.use('/uploads', express.static(uploadsDir, { maxAge: '1d' }));

// 5. Use the routes
app.use('/api/auth/login', authRateLimiter);
app.use('/api/auth/forgot-password', authRateLimiter);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/styles', publicCache('/api/styles'), styleRoutes);
app.use('/api/productions', publicCache('/api/productions'), productionRoutes);
app.use('/api/events', publicCache('/api/events'), eventRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/dmt-bookings', dmtRoutes);
app.use('/api/gurus', publicCache('/api/gurus'), guruRoutes);
app.use('/api/settings', publicCache('/api/settings', 120 * 1000), settingsRoutes);
app.use('/api/signatures', publicCache('/api/signatures'), signatureRoutes);
app.use('/api/gallery', publicCache('/api/gallery'), galleryRoutes);
app.use('/api/testimonials', publicCache('/api/testimonials'), testimonialRoutes);
app.use('/api/media', mediaRoutes);

// 6. Connect to MongoDB with tuned connection pool
mongoose.connect(process.env.MONGO_URI, {
  maxPoolSize: 50,
  minPoolSize: 5,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
})
  .then(async () => {
    console.log("✅ MongoDB Connected Successfully");

    try {
      // Only seed default admin if no admin account exists yet — never overwrite existing admin password
      const existingAdmin = await User.findOne({ role: 'admin' }).select('_id').lean();
      if (!existingAdmin) {
        const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || 'sneha.hosadodde2004@gmail.com';
        const initialPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(initialPassword, salt);

        await User.create({
          fullName: 'Main Administrator',
          email: adminEmail,
          password: hashedPassword,
          role: 'admin',
          isApproved: true
        });
        console.log("🚀 Initial admin account created.");
      }
    } catch (err) {
      console.error("Admin initialization error:", err.message);
    }
  })
  .catch(err => console.log("❌ MongoDB Connection Error: ", err));

// 7. Health & Basic Test Routes
app.get('/api/health', (req, res) => {
  res.status(200).json({
    ok: true,
    dbReady: mongoose.connection.readyState === 1,
    uptime: Math.round(process.uptime()),
  });
});

app.get('/', (req, res) => {
    res.send("Ruh Dance Production API v1.4 - Media Upload Fix Live");
});

// 8. Global Error Handler Middleware (Prevents HTML 500 error pages)
app.use((err, req, res, next) => {
  console.error("❌ Global Express Error:", err);
  if (res.headersSent) {
    return next(err);
  }
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Server Error'
  });
});

// 9. Define the Port and Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is flying on port ${PORT}`);
});
