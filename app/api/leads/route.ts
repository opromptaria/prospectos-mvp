import { NextResponse } from 'next/server';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createClient } from '@libsql/client';

type Lead = Record<string, unknown> & { id?: string };
const useTurso = Boolean(process.env.TURSO_DATABASE_URL && process.env.TURSO_AUTH_TOKEN);
const db = useTurso ? createClient({ url: process.env.TURSO_DATABASE_URL!, authToken: process.env.TURSO_AUTH_TOKEN }) : null;
const file = () => process.env.DB_FILE || path.join(process.cwd(), 'data', 'leads.json');

async function readFileLeads(): Promise<Lead[]> { try { return JSON.parse(await fs.readFile(file(), 'utf8')); } catch { return []; } }

async function ensureDb() {
  if (!db) return;
  await db.execute('CREATE TABLE IF NOT EXISTS leads (id TEXT PRIMARY KEY, payload TEXT NOT NULL)');
}

export async function GET() {
  if (db) {
    await ensureDb();
    const result = await db.execute('SELECT payload FROM leads ORDER BY rowid DESC');
    return NextResponse.json(result.rows.map(row => JSON.parse(String(row.payload))));
  }
  return NextResponse.json(await readFileLeads());
}

export async function POST(request: Request) {
  try {
    const leads = await request.json() as Lead[];
    if (!Array.isArray(leads)) return NextResponse.json({ error: 'Esperado array de leads' }, { status: 400 });
    if (db) {
      await ensureDb();
      for (const lead of leads) {
        const id = String(lead.id || crypto.randomUUID());
        await db.execute({ sql: 'INSERT OR REPLACE INTO leads (id, payload) VALUES (?, ?)', args: [id, JSON.stringify({ ...lead, id })] });
      }
      return NextResponse.json({ ok: true, count: leads.length, storage: 'turso-sqlite' });
    }
    const target = file();
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, JSON.stringify(leads, null, 2));
    return NextResponse.json({ ok: true, count: leads.length, storage: 'file-fallback' });
  } catch {
    return NextResponse.json({ error: 'Falha ao salvar leads' }, { status: 500 });
  }
}
