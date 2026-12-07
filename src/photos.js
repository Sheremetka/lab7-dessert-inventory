import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { HttpError } from './errors.js';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

function detectImageExtension(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'jpg';
  }
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return 'png';
  }
  const header = buffer.subarray(0, 12).toString('latin1');
  if (header.startsWith('GIF87a') || header.startsWith('GIF89a')) {
    return 'gif';
  }
  if (header.startsWith('RIFF') && header.slice(8, 12) === 'WEBP') {
    return 'webp';
  }
  return null;
}

export async function savePhoto(photoDir, file) {
  const extension = detectImageExtension(file.buffer);
  if (!extension) {
    throw new HttpError(400, 'Файл не є зображенням: дозволено JPEG, PNG, WEBP або GIF.');
  }
  const filename = `${randomUUID()}.${extension}`;
  await writeFile(path.join(photoDir, filename), file.buffer);
  return filename;
}

export async function deletePhoto(photoDir, filename) {
  if (!filename) {
    return;
  }
  try {
    await unlink(path.join(photoDir, filename));
  } catch (error) {
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
}