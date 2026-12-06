// 1. Load environment variables IMMEDIATELY
require('dotenv').config(); 
const User = require('./models/User'); 

const bcrypt = require('bcryptjs');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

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

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure uploads directory exists
const fs = require('fs');
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploaded files as static assets
app.use('/uploads', express.static(uploadsDir));

// 5. Use the routes
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/styles', styleRoutes);
app.use('/api/productions', productionRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/dmt-bookings', dmtRoutes);
app.use('/api/gurus', guruRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/signatures', signatureRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/media', mediaRoutes);

// 6. Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("✅ MongoDB Connected Successfully");

    try {
      const adminEmail = 'sneha.hosadodde2004@gmail.com';
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);

      await User.findOneAndUpdate(
        { role: 'admin' }, 
        { 
          fullName: 'Main Administrator',
          email: adminEmail,
          password: hashedPassword,
          role: 'admin',
          isApproved: true
        },
        { upsert: true, new: true }
      );
      
      console.log("🚀 Admin account synchronized: sneha.hosadodde2004@gmail.com / admin123");
    } catch (err) {
      console.error("Admin initialization error:", err.message);
    }
  })
  .catch(err => console.log("❌ MongoDB Connection Error: ", err));

// 7. Basic Test Route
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
