import multer from 'multer';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { env } from '../config/env.js';

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

const ALLOWED_RESUME_EXTS = new Set(['.pdf', '.doc', '.docx']);
const ALLOWED_IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const ALLOWED_CERT_EXTS = new Set(['.pdf', '.png', '.jpg', '.jpeg']);

function buildUploader(subFolder, allowedExts) {
  const targetDir = path.join(env.uploadsDir, subFolder);
  ensureDir(targetDir);

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      ensureDir(targetDir);
      cb(null, targetDir);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const safeName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
      cb(null, safeName);
    },
  });

  return multer({
    storage,
    limits: { fileSize: env.maxUploadBytes },
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      if (!allowedExts.has(ext)) {
        return cb(
          new Error(
            `Invalid file type (${ext || 'unknown'}). Allowed formats: ${Array.from(allowedExts).join(', ')}`
          )
        );
      }
      cb(null, true);
    },
  });
}

export const resumeUpload = buildUploader('resumes', ALLOWED_RESUME_EXTS);
export const avatarUpload = buildUploader('avatars', ALLOWED_IMAGE_EXTS);
export const certUpload = buildUploader('certificates', ALLOWED_CERT_EXTS);
