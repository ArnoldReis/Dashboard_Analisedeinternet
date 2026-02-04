import initSqlJs, { Database } from 'sql.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Garante que a pasta data existe
const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = process.env.DB_PATH || path.join(dataDir, 'monitor.db');

let db: Database;

export async function initDatabase(): Promise<Database> {
    const SQL = await initSqlJs();

    // Tenta carregar banco existente
    if (fs.existsSync(dbPath)) {
        const buffer = fs.readFileSync(dbPath);
        db = new SQL.Database(buffer);
        console.log(`[DB] SQLite carregado de: ${dbPath}`);
    } else {
        db = new SQL.Database();
        console.log(`[DB] Novo banco SQLite criado`);
    }

    // Lê e executa o schema
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf-8');
    db.run(schema);

    // Salva o banco periodicamente
    setInterval(() => saveDatabase(), 30000); // A cada 30 segundos

    return db;
}

export function saveDatabase() {
    if (db) {
        const data = db.export();
        const buffer = Buffer.from(data);
        fs.writeFileSync(dbPath, buffer);
    }
}

export function getDb(): Database {
    return db;
}

export default { initDatabase, getDb, saveDatabase };
