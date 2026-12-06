const express = require('express');
const mongoose = require('mongoose');
const { GridFSBucket, ObjectId } = require('mongodb');

const router = express.Router();

// @route   GET /api/media/:id
// @desc    Stream uploaded image/video from MongoDB GridFS with HTTP Range support
router.get('/:id', async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
      return res.status(503).json({ success: false, message: 'Database not connected' });
    }

    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid media ID' });
    }

    const fileId = new ObjectId(req.params.id);
    const bucket = new GridFSBucket(mongoose.connection.db, { bucketName: 'uploads' });
    const files = await bucket.find({ _id: fileId }).toArray();

    if (!files || files.length === 0) {
      return res.status(404).json({ success: false, message: 'Media not found' });
    }

    const file = files[0];
    const contentType = file.contentType || file.metadata?.mimetype || 'application/octet-stream';
    const fileSize = file.length;
    const range = req.headers.range;

    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Type', contentType);

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

      if (Number.isNaN(start) || start >= fileSize || end >= fileSize || start > end) {
        res.setHeader('Content-Range', `bytes */${fileSize}`);
        return res.status(416).end();
      }

      const chunkSize = end - start + 1;
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${fileSize}`);
      res.setHeader('Content-Length', chunkSize);

      const downloadStream = bucket.openDownloadStream(fileId, { start, end: end + 1 });
      downloadStream.on('error', () => {
        if (!res.headersSent) res.status(500).end();
      });
      return downloadStream.pipe(res);
    }

    res.status(200);
    res.setHeader('Content-Length', fileSize);
    const downloadStream = bucket.openDownloadStream(fileId);
    downloadStream.on('error', () => {
      if (!res.headersSent) res.status(500).end();
    });
    return downloadStream.pipe(res);
  } catch (err) {
    console.error('Media stream error:', err.message);
    if (!res.headersSent) {
      return res.status(500).json({ success: false, message: 'Failed to stream media' });
    }
  }
});

module.exports = router;
