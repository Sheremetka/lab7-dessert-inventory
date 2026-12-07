import { Router } from 'express';
import * as repository from '../repository.js';
import { upload, savePhoto, deletePhoto } from '../photos.js';
import { parseId, validateName, validateDescription } from '../validation.js';
import { HttpError } from '../errors.js';
import { renderPage, renderDessert } from '../html.js';

async function findDessertOrFail(id) {
    const row = await repository.findById(id);
    if (!row) {
        throw new HttpError(404, `Десерт з id ${id} не знайдено.`);
    }
    return row;
}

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
    router.get('/', async (req, res) => {
        const rows = await repository.findAll();
        res.json(rows.map((row) => repository.toDessert(row)));
    });
    router.get('/:id', async (req, res) => {
        const id = parseId(req.params.id);
        const row = await findDessertOrFail(id);
        res.json(repository.toDessert(row));
    });
    return router;
}