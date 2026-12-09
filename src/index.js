import 'dotenv/config';
import { Command, InvalidArgumentError } from 'commander';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from './app.js';
import { pool } from './db.js';

function parsePort(value) {
  const port = Number(value);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new InvalidArgumentError('порт має бути цілим числом від 1 до 65535.');
  }
  return port;
}

const program = new Command();

program
  .name('dessert-inventory')
  .description('Сервіс інвентаризації десертів')
  .requiredOption('-H, --host <host>', 'адреса сервера')
  .requiredOption('-p, --port <port>', 'порт сервера', parsePort)
  .requiredOption('-d, --dir <path>', 'директорія для фото')
  .parse(process.argv);

const options = program.opts();
const photoDir = path.resolve(options.dir);
fs.mkdirSync(photoDir, { recursive: true });

try {
  await pool.query('SELECT 1');
  console.log('Підключення до бази даних успішне');
} catch (error) {
  console.error(`Не вдалося підключитися до бази даних: ${error.message}`);
  process.exit(1);
}

const app = createApp(photoDir);

app.listen(options.port, options.host, () => {
  console.log(`Сервер запущено на http://${options.host}:${options.port}`);
  console.log(`Директорія для фото: ${photoDir}`);
  console.log(`Документація: http://localhost:${options.port}/api-docs`);
});