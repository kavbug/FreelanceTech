const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

const hasCloudinary =
  Boolean(process.env.CLOUDINARY_CLOUD_NAME) &&
  Boolean(process.env.CLOUDINARY_API_KEY) &&
  Boolean(process.env.CLOUDINARY_API_SECRET);

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

/**
 * Uploads a multer memory/disk buffer to Cloudinary if configured,
 * otherwise stores it under /uploads and returns a local URL path.
 */
async function uploadFile(file, folder = 'freelancetech') {
  if (!file) return null;

  if (hasCloudinary) {
    const resourceType = file.mimetype === 'application/pdf' || !file.mimetype.startsWith('image/')
      ? 'raw'
      : 'image';

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: resourceType },
        (error, res) => {
          if (error) reject(error);
          else resolve(res);
        }
      );
      stream.end(file.buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      filename: file.originalname,
    };
  }

  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');
  const targetDir = path.join(uploadsDir, safeFolder);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  const ext = path.extname(file.originalname || '').toLowerCase();
  const baseName = path
    .basename(file.originalname || 'file', ext)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);
  const uniqueName = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}_${baseName}${ext}`;
  const fullPath = path.join(targetDir, uniqueName);

  fs.writeFileSync(fullPath, file.buffer);

  return {
    url: `/uploads/${safeFolder}/${uniqueName}`,
    publicId: null,
    filename: file.originalname,
  };
}

module.exports = { uploadFile, hasCloudinary, uploadsDir };
