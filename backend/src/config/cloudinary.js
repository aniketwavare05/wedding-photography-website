const { v2: cloudinary } = require('cloudinary');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const hasCloudinaryConfig = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (hasCloudinaryConfig) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
}

function getUploadsDir() {
  if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
    return path.join(os.tmpdir(), 'widelensby_amol_uploads');
  }
  return path.join(__dirname, '..', '..', 'uploads');
}

function ensureUploadsDir() {
  const dir = getUploadsDir();
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

/**
 * Uploads an image or video buffer to Cloudinary when configured,
 * or persists it safely to local /uploads (or /tmp on serverless) during development.
 */
async function uploadMediaBuffer(file, folder = 'widelensby_amol') {
  const isVideo = file.mimetype.startsWith('video/');
  const resourceType = isVideo ? 'video' : 'image';

  if (hasCloudinaryConfig) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: resourceType,
          transformation: isVideo ? undefined : [{ quality: 'auto', fetch_format: 'auto' }]
        },
        (error, result) => {
          if (error) return reject(error);
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            mediaType: isVideo ? 'video' : 'photo',
            storage: 'cloudinary'
          });
        }
      );
      stream.end(file.buffer);
    });
  }

  if (process.env.VERCEL) {
    throw new Error(
      'Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are required for persistent uploads on Vercel.'
    );
  }

  const uploadsDir = ensureUploadsDir();
  const ext = path.extname(file.originalname || '').toLowerCase() || (isVideo ? '.mp4' : '.jpg');
  const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const targetPath = path.join(uploadsDir, safeName);
  await fs.promises.writeFile(targetPath, file.buffer);

  return {
    url: `/uploads/${safeName}`,
    publicId: `local:${safeName}`,
    mediaType: isVideo ? 'video' : 'photo',
    storage: 'local'
  };
}

async function deleteMediaAsset(publicId, mediaType = 'photo') {
  if (!publicId) return;
  if (publicId.startsWith('local:')) {
    const filename = publicId.replace('local:', '');
    const filePath = path.join(getUploadsDir(), path.basename(filename));
    if (fs.existsSync(filePath)) {
      await fs.promises.unlink(filePath).catch(() => {});
    }
    return;
  }

  if (hasCloudinaryConfig) {
    await cloudinary.uploader
      .destroy(publicId, { resource_type: mediaType === 'video' ? 'video' : 'image' })
      .catch(() => {});
  }
}

module.exports = {
  hasCloudinaryConfig,
  getUploadsDir,
  uploadMediaBuffer,
  deleteMediaAsset
};
