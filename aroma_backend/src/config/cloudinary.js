const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary SDK
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Storage for dish images (auto-optimized)
const imageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'aroma/images',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
    transformation: [
      { width: 800, height: 800, crop: 'limit', quality: 'auto', fetch_format: 'auto' },
    ],
  },
});

// Storage for 3D model files (.glb) — stored as raw uploads
const modelStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'aroma/models',
    resource_type: 'raw',
    allowed_formats: ['glb', 'gltf'],
  },
});

// Storage for USDZ files (iOS AR Quick Look)
const usdzStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'aroma/models',
    resource_type: 'raw',
    allowed_formats: ['usdz'],
  },
});

// Multer upload middleware — handles multiple fields
const upload = multer({
  storage: multer.memoryStorage(), // Use memory storage; we'll upload to Cloudinary manually
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB max per file (3D models can be large)
  },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'image') {
      const allowed = ['image/jpeg', 'image/png', 'image/webp'];
      if (allowed.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Invalid image format. Use JPG, PNG, or WebP.'), false);
      }
    } else if (file.fieldname === 'model') {
      // GLB files may come as application/octet-stream
      cb(null, true);
    } else if (file.fieldname === 'usdz') {
      cb(null, true);
    } else {
      cb(new Error('Unexpected field'), false);
    }
  },
});

// Helper: upload buffer to Cloudinary
const uploadToCloudinary = (buffer, options) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
    stream.end(buffer);
  });
};

module.exports = {
  cloudinary,
  upload,
  uploadToCloudinary,
};
