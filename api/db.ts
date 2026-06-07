import Database from 'better-sqlite3'
import fs from 'fs'
import path from 'path'

const dataDir = path.join(process.cwd(), 'api', 'data')
const dbPath = path.join(dataDir, 'workshop.sqlite')

export type DbCategoryRow = {
  id: string
  name: string
  sort_order: number
  is_active: number
  created_at: string
  updated_at: string
}

export type DbPartRow = {
  id: string
  name: string
  sku: string | null
  description: string | null
  price_citizen: number
  price_military: number
  currency: string
  category_id: string
  is_available: number
  is_published: number
  created_at: string
  updated_at: string
}

export type DbSettingsRow = {
  key: string
  value: string
  updated_at: string
}

fs.mkdirSync(dataDir, { recursive: true })

export const db = new Database(dbPath)

export function initDb(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS parts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      sku TEXT,
      description TEXT,
      price_citizen REAL NOT NULL,
      price_military REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'SAR',
      category_id TEXT NOT NULL,
      is_available INTEGER NOT NULL DEFAULT 1,
      is_published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_parts_category_id ON parts(category_id);
    CREATE INDEX IF NOT EXISTS idx_parts_name ON parts(name);

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `)

  const now = new Date().toISOString()

  const categoriesCount = db
    .prepare('SELECT COUNT(*) as count FROM categories')
    .get() as { count: number }

  const insertCategory = db.prepare(
    'INSERT INTO categories (id, name, sort_order, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
  )
  const selectCategory = db.prepare('SELECT id FROM categories WHERE id = ?')

  if (categoriesCount.count === 0) {
    insertCategory.run('cat-engine', 'قطع المحرك', 1, 1, now, now)
    insertCategory.run('cat-brakes', 'الفرامل', 2, 1, now, now)
    insertCategory.run('cat-electrical', 'كهرباء', 3, 1, now, now)
    insertCategory.run('cat-oils', 'زيوت وسوائل', 4, 1, now, now)
  }

  const bodyCategory = selectCategory.get('cat-body') as { id?: string } | undefined
  if (!bodyCategory?.id) {
    insertCategory.run('cat-body', 'هيكل المركبة', 5, 1, now, now)
  }

  const partsCount = db
    .prepare('SELECT COUNT(*) as count FROM parts')
    .get() as { count: number }

  if (partsCount.count === 0) {
    const insertPart = db.prepare(
      'INSERT INTO parts (id, name, sku, description, price_citizen, price_military, currency, category_id, is_available, is_published, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    )

    insertPart.run(
      'part-001',
      'فلتر زيت',
      'OF-001',
      'فلتر زيت مناسب لعدد من السيارات (مثال)',
      45,
      40,
      'SAR',
      'cat-oils',
      1,
      1,
      now,
      now,
    )

    insertPart.run(
      'part-002',
      'فحمات أمامية',
      'BR-201',
      'فحمات فرامل أمامية (مثال)',
      180,
      165,
      'SAR',
      'cat-brakes',
      1,
      1,
      now,
      now,
    )
  }

  const priceNotice = db
    .prepare('SELECT key FROM settings WHERE key = ?')
    .get('price_notice') as { key?: string } | undefined

  if (!priceNotice?.key) {
    db.prepare('INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)').run(
      'price_notice',
      'الأسعار قابلة للتغيير حسب توفر القطعة.',
      now,
    )
  }

  const footerText = db
    .prepare('SELECT key FROM settings WHERE key = ?')
    .get('footer_text') as { key?: string } | undefined

  if (!footerText?.key) {
    db.prepare('INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)').run(
      'footer_text',
      'تابعنا لتحديثات الأسعار والعروض.',
      now,
    )
  }
}

