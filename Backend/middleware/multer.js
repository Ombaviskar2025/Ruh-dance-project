const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const mongoose = require('mongoose');
const { GridFSBucket } = require('mongodb');
const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');

const hasCloudinary = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name_here' &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_KEY !== 'your_api_key_here' &&
  process.env.CLOUDINARY_API_SECRET &&
  process.env.CLOUDINARY_API_SECRET !== 'your_api_secret_here'
);

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  'image/x-icon',
  'image/vnd.microsoft.icon',
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-msvideo',
  'video/x-matroska',
]);

// Memory storage allows us to inspect buffer and upload to Cloudinary, GridFS, or disk
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500 MB limit
  fileFilter: (req, file, cb) => {
    const mime = (file.mimetype || '').toLowerCase();
    const ext = path.extname(file.originalname || '').toLowerCase();
    const allowedExts = new Set([
      '.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.ico',
      '.mp4', '.webm', '.mov', '.avi', '.mkv', '.m4v'
    ]);
    if (
      ALLOWED_MIME_TYPES.has(mime) ||
      mime.startsWith('image/') ||
      mime.startsWith('video/') ||
      allowedExts.has(ext)
    ) {
      return cb(null, true);
    }
    return cb(new Error('Unsupported file type. Only image and video files are allowed.'));
  },
});

/**
 * Normalizes arguments so both (buffer, originalname, mimetype) and
 * legacy 2-arg (buffer, mimetype) callers work properly.
 */
const normalizeMediaArgs = (originalname, mimetype) => {
  if (!mimetype && typeof originalname === 'string' && originalname.includes('/')) {
    return { resolvedName: '', resolvedMime: originalname };
  }
  return { resolvedName: originalname || '', resolvedMime: mimetype || '' };
};

/**
 * Saves media to Cloudinary (if configured), otherwise persists in MongoDB GridFS
 * (so files survive Render's ephemeral filesystem restarts), falling back to local /uploads
 * only if MongoDB is disconnected.
 */
const saveMedia = async (buffer, originalname, mimetype) => {
  if (!buffer) return '';

  const { resolvedName, resolvedMime } = normalizeMediaArgs(originalname, mimetype);
  const ext = path.extname(resolvedName) || (resolvedMime.startsWith('video/') ? '.mp4' : '.jpg');
  const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
  const baseUrl = process.env.BACKEND_URL || 'https://ruh-dance-project.onrender.com';

  // 1. Try Cloudinary if environment variables are set
  if (hasCloudinary) {
    try {
      const resourceType = resolvedMime.startsWith('video/') ? 'video' : 'image';
      const cloudUrl = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: 'ruh-dance',
            resource_type: resourceType,
            chunk_size: 6000000,
            timeout: 60000,
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result.secure_url);
          }
        );
        const readable = new Readable();
        readable.push(buffer);
        readable.push(null);
        readable.pipe(uploadStream);
      });
      return cloudUrl;
    } catch (cloudErr) {
      console.warn('Cloudinary upload failed, falling back to persistent DB storage:', cloudErr.message);
    }
  }

  // 2. Persistent Fallback: Save to MongoDB GridFS so files survive ephemeral server restarts
  if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
    try {
      const bucket = new GridFSBucket(mongoose.connection.db, {
        bucketName: 'uploads',
        chunkSizeBytes: 1024 * 1024,
      });
      const contentType = resolvedMime || (ext === '.mp4' ? 'video/mp4' : 'application/octet-stream');
      const fileId = await new Promise((resolve, reject) => {
        const uploadStream = bucket.openUploadStream(filename, {
          contentType,
          metadata: { originalname: resolvedName, mimetype: contentType },
        });
        uploadStream.on('error', reject);
        uploadStream.on('finish', () => resolve(uploadStream.id));
        const readable = new Readable();
        readable.push(buffer);
        readable.push(null);
        readable.pipe(uploadStream);
      });
      return `${baseUrl}/api/media/${fileId.toString()}`;
    } catch (gridErr) {
      console.warn('GridFS upload failed, falling back to local disk:', gridErr.message);
    }
  }

  // 3. Last-resort fallback: Save to backend /uploads directory
  const uploadsDir = path.join(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const filePath = path.join(uploadsDir, filename);
  fs.writeFileSync(filePath, buffer);

  return `${baseUrl}/uploads/${filename}`;
};

upload.saveMedia = saveMedia;
upload.uploadToCloudinary = saveMedia; // Backward-compatible alias

module.exports = upload;
