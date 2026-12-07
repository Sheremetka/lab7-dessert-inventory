import { HttpError } from './errors.js';

const MAX_ID = 2147483647;

export function parseId(value) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    throw new HttpError(400, 'Ідентифікатор має бути цілим додатним числом.');
  }
  const id = Number(value);
  if (id < 1 || id > MAX_ID) {
    throw new HttpError(400, `Ідентифікатор має бути від 1 до ${MAX_ID}.`);
  }
  return id;
}

export function validateName(value) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new HttpError(400, 'Назва десерту обов’язкова.');
  }
  const name = value.trim();
  if (name.length > 100) {
    throw new HttpError(400, 'Назва десерту має містити не більше 100 символів.');
  }
  return name;
}

export function validateDescription(value) {
  if (typeof value !== 'string') {
    throw new HttpError(400, 'Опис десерту має бути рядком.');
  }
  return value.trim();
}