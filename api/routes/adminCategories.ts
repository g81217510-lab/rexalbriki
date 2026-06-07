import { Router, type Request, type Response } from 'express'
import { nanoid } from 'nanoid'
import { db, type DbCategoryRow } from '../db'

const router = Router()

router.get('/', (req: Request, res: Response) => {
  const rows = db
    .prepare(
      'SELECT id, name, sort_order, is_active, created_at, updated_at FROM categories ORDER BY sort_order ASC, name ASC',
    )
    .all() as DbCategoryRow[]

  res.json({
    success: true,
    items: rows.map((r) => ({
      id: r.id,
      name: r.name,
      sortOrder: r.sort_order,
      isActive: Boolean(r.is_active),
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    })),
  })
})

router.post('/', (req: Request, res: Response) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
  const sortOrder = Number(req.body?.sortOrder || 0)
  const isActive = req.body?.isActive === false ? 0 : 1

  if (!name) {
    res.status(400).json({ success: false, error: 'missing_name' })
    return
  }

  const now = new Date().toISOString()
  const id = `cat-${nanoid(10)}`

  db.prepare(
    'INSERT INTO categories (id, name, sort_order, is_active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(id, name, sortOrder, isActive, now, now)

  res.json({ success: true, id })
})

router.patch('/:id', (req: Request, res: Response) => {
  const id = req.params.id
  const row = db.prepare('SELECT id FROM categories WHERE id = ?').get(id) as { id?: string } | undefined
  if (!row?.id) {
    res.status(404).json({ success: false, error: 'not_found' })
    return
  }

  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : undefined
  const sortOrder =
    req.body?.sortOrder === undefined || req.body?.sortOrder === null
      ? undefined
      : Number(req.body.sortOrder)
  const isActive =
    req.body?.isActive === undefined || req.body?.isActive === null
      ? undefined
      : req.body.isActive
        ? 1
        : 0

  const now = new Date().toISOString()

  db.prepare(
    `
    UPDATE categories SET
      name = COALESCE(@name, name),
      sort_order = COALESCE(@sortOrder, sort_order),
      is_active = COALESCE(@isActive, is_active),
      updated_at = @now
    WHERE id = @id
  `,
  ).run({ id, name: name ?? null, sortOrder: sortOrder ?? null, isActive: isActive ?? null, now })

  res.json({ success: true })
})

router.delete('/:id', (req: Request, res: Response) => {
  const id = req.params.id
  db.prepare('DELETE FROM categories WHERE id = ?').run(id)
  res.json({ success: true })
})

export default router

