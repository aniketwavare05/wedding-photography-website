const { v2: cloudinary } = require('cloudinary');
const fs = require('fs');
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

const uploadsDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

/**
 * Uploads an image or video buffer to Cloudinary when configured,
 * or persists it safely to backend/uploads during local development.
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
    const filePath = path.join(uploadsDir, path.basename(filename));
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
  uploadMediaBuffer,
  deleteMediaAsset
};
