import { pool } from './db.js';

export function toDessert(row, includePhoto = true) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    ...(includePhoto && {
      photo_url: row.photo_filename ? `/desserts/${row.id}/photo` : null,
    }),
    created_at: row.created_at.toISOString(),
  };
}

export async function findAll() {
  const result = await pool.query('SELECT * FROM desserts ORDER BY id');
  return result.rows;
}

export async function findById(id) {
  const result = await pool.query('SELECT * FROM desserts WHERE id = $1', [id]);
  return result.rows[0] ?? null;
}

export async function create({ name, description, photoFilename }) {
  const result = await pool.query(
    'INSERT INTO desserts (name, description, photo_filename) VALUES ($1, $2, $3) RETURNING *',
    [name, description, photoFilename]
  );
  return result.rows[0];
}

export async function updateFields(id, { name, description }) {
  const result = await pool.query(
    `UPDATE desserts
     SET name = COALESCE($2, name), description = COALESCE($3, description)
     WHERE id = $1
     RETURNING *`,
    [id, name ?? null, description ?? null]
  );
  return result.rows[0] ?? null;
}

export async function updatePhoto(id, photoFilename) {
  const result = await pool.query(
    'UPDATE desserts SET photo_filename = $2 WHERE id = $1 RETURNING *',
    [id, photoFilename]
  );
  return result.rows[0] ?? null;
}

export async function remove(id) {
  const result = await pool.query('DELETE FROM desserts WHERE id = $1 RETURNING *', [id]);
  return result.rows[0] ?? null;
}