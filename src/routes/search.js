import { Router } from 'express';
import * as repository from '../repository.js';
import { parseId } from '../validation.js';
import { HttpError, methodNotAllowed } from '../errors.js';
import { renderPage, renderDessert } from '../html.js';

export function createSearchRouter() {
  const router = Router();

  router.get('/', async (req, res) => {
    const id = parseId(req.query.id);
    const row = await repository.findById(id);
    if (!row) {
      throw new HttpError(404, `Десерт з id ${id} не знайдено.`);
    }

    const includePhoto = req.query.includePhoto !== undefined;
    const dessert = repository.toDessert(row, includePhoto);

    res.format({
      json: () => res.json(dessert),
      html: () => res.send(renderPage('Результат пошуку', renderDessert(dessert))),
      default: () => res.json(dessert),
    });
  });
  router.all('/', methodNotAllowed(['GET']));
  return router;
}