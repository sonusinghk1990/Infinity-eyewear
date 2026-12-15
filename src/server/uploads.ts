import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const UPLOADS_DIR = path.resolve(process.cwd(), '.data', 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB

const ALLOWED_MIME_EXT: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

function matchesMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 12) return false;
  if (ext === '.jpg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === '.png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  if (ext === '.webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export function saveValidatedImageUpload(
  mimeType: string,
  dataBase64: string
): { url: string; filename: string } {
  const normalizedMime = mimeType.toLowerCase().trim();
  const ext = ALLOWED_MIME_EXT[normalizedMime];
  if (!ext) {
    throw new Error('Only JPEG, PNG, and WebP images are permitted.');
  }

  const cleanedBase64 = dataBase64.replace(/^data:[^;]+;base64,/, '');
  const buffer = Buffer.from(cleanedBase64, 'base64');

  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error('Image size must be between 1 byte and 5 MB.');
  }

  if (!matchesMagicBytes(buffer, ext)) {
    throw new Error('Uploaded file content does not match the declared image format.');
  }

  const safeFilename = `${crypto.randomUUID()}${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, safeFilename);
  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid upload target path.');
  }

  fs.writeFileSync(targetPath, buffer);
  return {
    filename: safeFilename,
    url: `/uploads/${safeFilename}`,
  };
}

export function resolveSafeUploadPath(requestedFilename: string): string | null {
  if (!/^[a-f0-9-]+\.(jpg|png|webp)$/i.test(requestedFilename)) {
    return null;
  }
  const resolved = path.resolve(UPLOADS_DIR, requestedFilename);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    return null;
  }
  if (!fs.existsSync(resolved)) {
    return null;
  }
  return resolved;
}
