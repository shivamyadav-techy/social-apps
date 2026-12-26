import multer from 'multer';
import { httpError } from '../utils/httpError.js';

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// Keeps the file in memory so it can be saved inside the post document
export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED.includes(file.mimetype)) return cb(null, true);
    cb(httpError(400, 'Only JPG, PNG, WEBP or GIF images are allowed'));
  },
}).single('image');
