import { v2 as cloudinary } from 'cloudinary';
import createHttpError from 'http-errors';

export const uploadAvatar = (buffer) => {
  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    throw createHttpError(503, 'Image storage is not configured');
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder: 'taskpro/avatars', transformation: [{ width: 200, height: 200, crop: 'fill' }] }, (err, result) =>
        err ? reject(err) : resolve(result.secure_url),
      )
      .end(buffer);
  });
};
