import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDessertsRouter } from './routes/desserts.js';
import { errorHandler, sendError, methodNotAllowed } from './errors.js';
import { createSearchRouter } from './routes/search.js';
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import swaggerUi from 'swagger-ui-express';

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public');
const openapiPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'openapi.yaml');
const openapiDocument = YAML.parse(readFileSync(openapiPath, 'utf8'));

export function createApp(photoDir) {
    const app = express();

    app.use(express.json());

    app.get('/RegisterForm.html', (req, res) => {
        res.sendFile(path.join(publicDir, 'RegisterForm.html'));
    });

    app.get('/SearchForm.html', (req, res) => {
        res.sendFile(path.join(publicDir, 'SearchForm.html'));
    });

    app.all('/RegisterForm.html', methodNotAllowed(['GET']));
    app.all('/SearchForm.html', methodNotAllowed(['GET']));

    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapiDocument));

    app.use('/desserts', createDessertsRouter(photoDir));
    app.use('/search', createSearchRouter());

    app.use((req, res) => {
        sendError(res, 404, `Шлях ${req.originalUrl} не знайдено.`);
    });

    app.use(errorHandler);

    return app;
}