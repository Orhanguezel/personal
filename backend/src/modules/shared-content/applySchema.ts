import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import { contentConfig } from './config';

// Release step: every statement in schema.sql only adds what is missing.
const file = process.argv[2];
if (!file) throw Error('schema file is required');
const connection = await mysql.createConnection({
  ...mysqlOptions(contentConfig),
  multipleStatements: true,
});
await connection.query(await readFile(file, 'utf8'));
await connection.end();

function mysqlOptions({ connectionLimit: _pool, ...options }: typeof contentConfig) {
  return options;
}
