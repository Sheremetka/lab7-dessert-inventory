import { Router } from 'express';
import * as repository from '../repository.js';
import { upload, savePhoto, deletePhoto } from '../photos.js';
import { validateName, validateDescription } from '../validation.js';
import { renderPage, renderDessert } from '../html.js';

export function createDessertsRouter(photoDir) {
  const router = Router();

  router.post('/', upload.single('photo'), async (req, res) => {
    const body = req.body ?? {};
    const name = validateName(body.name);
    const description = validateDescription(body.description ?? '');
    const photoFilename = req.file ? await savePhoto(photoDir, req.file) : null;

    let row;
    try {
      row = await repository.create({ name, description, photoFilename });
    } catch (error) {
      await deletePhoto(photoDir, photoFilename);
      throw error;
    }

    const dessert = repository.toDessert(row);
    res.status(201).location(`/desserts/${dessert.id}`).format({
      json: () => res.json(dessert),
      html: () => res.send(renderPage('Десерт зареєстровано', renderDessert(dessert))),
      default: () => res.json(dessert),
    });
  });

  return router;
}