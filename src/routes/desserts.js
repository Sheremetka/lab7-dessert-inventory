import { Router } from 'express';
import * as repository from '../repository.js';
import { upload, savePhoto, deletePhoto } from '../photos.js';
import { parseId, validateName, validateDescription } from '../validation.js';
import { HttpError, methodNotAllowed } from '../errors.js';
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
    router.get('/:id/photo', async (req, res, next) => {
        const id = parseId(req.params.id);
        const row = await findDessertOrFail(id);
        if (!row.photo_filename) {
            throw new HttpError(404, `У десерту з id ${id} немає фото.`);
        }
        res.sendFile(row.photo_filename, { root: photoDir }, (error) => {
            if (error && !res.headersSent) {
                next(error.code === 'ENOENT'
                    ? new HttpError(404, 'Файл фото не знайдено.')
                    : error);
            }
        });
    });
    router.patch('/:id', async (req, res) => {
        const id = parseId(req.params.id);
        if (!req.is('application/json')) {
            throw new HttpError(415, 'Тіло запиту має бути у форматі application/json.');
        }

        const body = req.body;
        if (typeof body !== 'object' || body === null || Array.isArray(body)) {
            throw new HttpError(400, 'Тіло запиту має бути JSON-об’єктом.');
        }

        const allowedFields = ['name', 'description'];
        const forbiddenFields = Object.keys(body).filter((key) => !allowedFields.includes(key));
        if (forbiddenFields.length > 0) {
            throw new HttpError(400, `Поля ${forbiddenFields.join(', ')} не можна змінювати.`);
        }
        if (!('name' in body) && !('description' in body)) {
            throw new HttpError(400, 'Потрібно передати хоча б одне поле: name або description.');
        }

        const fields = {};
        if ('name' in body) {
            fields.name = validateName(body.name);
        }
        if ('description' in body) {
            fields.description = validateDescription(body.description);
        }

        const row = await repository.updateFields(id, fields);
        if (!row) {
            throw new HttpError(404, `Десерт з id ${id} не знайдено.`);
        }
        res.json(repository.toDessert(row));
    });
    router.delete('/:id', async (req, res) => {
        const id = parseId(req.params.id);
        const row = await repository.remove(id);
        if (!row) {
            throw new HttpError(404, `Десерт з id ${id} не знайдено.`);
        }
        await deletePhoto(photoDir, row.photo_filename);
        res.status(204).end();
    });
    router.put('/:id/photo', upload.single('photo'), async (req, res) => {
        const id = parseId(req.params.id);
        const existing = await findDessertOrFail(id);
        if (!req.file) {
            throw new HttpError(400, 'Файл фото не передано: використайте поле "photo" у multipart/form-data.');
        }

        const photoFilename = await savePhoto(photoDir, req.file);
        let row;
        try {
            row = await repository.updatePhoto(id, photoFilename);
        } catch (error) {
            await deletePhoto(photoDir, photoFilename);
            throw error;
        }
        if (!row) {
            await deletePhoto(photoDir, photoFilename);
            throw new HttpError(404, `Десерт з id ${id} не знайдено.`);
        }

        await deletePhoto(photoDir, existing.photo_filename);
        res.json(repository.toDessert(row));
    });
    router.all('/', methodNotAllowed(['GET', 'POST']));
    router.all('/:id', methodNotAllowed(['GET', 'PATCH', 'DELETE']));
    router.all('/:id/photo', methodNotAllowed(['GET', 'PUT']));
    return router;
}