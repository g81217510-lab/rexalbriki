import { Router, type Request, type Response } from 'express'
import { nanoid } from 'nanoid'
import { db, type DbPartRow } from '../db'

const router = Router()

router.get('/', (req: Request, res: Response) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
  const categoryId = typeof req.query.categoryId === 'string' ? req.query.categoryId.trim() : ''

  const where: string[] = []
  const params: Record<string, string> = {}

  if (categoryId) {
    where.push('p.category_id = @categoryId')
    params.categoryId = categoryId
  }

  if (search) {
    where.push('(p.name LIKE @q OR p.sku LIKE @q)')
    params.q = `%${search}%`
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : ''

  const rows = db
    .prepare(
      `
      SELECT
        p.id,
        p.name,
        p.sku,
        p.description,
        p.price_citizen,
        p.price_military,
        p.currency,
        p.category_id,
        p.is_available,
        p.is_published,
        p.created_at,
        p.updated_at,
        c.name as category_name
      FROM parts p
      JOIN categories c ON c.id = p.category_id
      ${whereSql}
      ORDER BY p.updated_at DESC
    `,
    )
    .all(params) as (DbPartRow & { category_name: string })[]

  res.json({
    success: true,
    items: rows.map((r) => ({
      id: r.id,
      name: r.name,
      sku: r.sku || undefined,
      description: r.description || undefined,
      priceCitizen: r.price_citizen,
      priceMilitary: r.price_military,
      currency: r.currency,
      categoryId: r.category_id,
      categoryName: r.category_name,
      isAvailable: Boolean(r.is_available),
      isPublished: Boolean(r.is_published),
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    })),
  })
})

router.post('/', (req: Request, res: Response) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
  const sku = typeof req.body?.sku === 'string' ? req.body.sku.trim() : ''
  const description = typeof req.body?.description === 'string' ? req.body.description.trim() : ''
  const priceCitizen = Number(req.body?.priceCitizen)
  const priceMilitary = Number(req.body?.priceMilitary)
  const categoryId = typeof req.body?.categoryId === 'string' ? req.body.categoryId.trim() : ''
  const isAvailable = req.body?.isAvailable === false ? 0 : 1
  const isPublished = req.body?.isPublished === false ? 0 : 1

  if (!name || !categoryId || Number.isNaN(priceCitizen) || Number.isNaN(priceMilitary)) {
    res.status(400).json({ success: false, error: 'invalid_payload' })
    return
  }

  const now = new Date().toISOString()
  const id = `part-${nanoid(10)}`

  db.prepare(
    `
    INSERT INTO parts (
      id, name, sku, description,
      price_citizen, price_military, currency,
      category_id, is_available, is_published,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'SAR', ?, ?, ?, ?, ?)
  `,
  ).run(
    id,
    name,
    sku || null,
    description || null,
    priceCitizen,
    priceMilitary,
    categoryId,
    isAvailable,
    isPublished,
    now,
    now,
  )

  res.json({ success: true, id })
})

router.patch('/:id', (req: Request, res: Response) => {
  const id = req.params.id
  const row = db.prepare('SELECT id FROM parts WHERE id = ?').get(id) as { id?: string } | undefined
  if (!row?.id) {
    res.status(404).json({ success: false, error: 'not_found' })
    return
  }

  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : undefined
  const sku = typeof req.body?.sku === 'string' ? req.body.sku.trim() : undefined
  const description =
    typeof req.body?.description === 'string' ? req.body.description.trim() : undefined
  const priceCitizen =
    req.body?.priceCitizen === undefined || req.body?.priceCitizen === null
      ? undefined
      : Number(req.body.priceCitizen)
  const priceMilitary =
    req.body?.priceMilitary === undefined || req.body?.priceMilitary === null
      ? undefined
      : Number(req.body.priceMilitary)
  const categoryId = typeof req.body?.categoryId === 'string' ? req.body.categoryId.trim() : undefined
  const isAvailable =
    req.body?.isAvailable === undefined || req.body?.isAvailable === null
      ? undefined
      : req.body.isAvailable
        ? 1
        : 0
  const isPublished =
    req.body?.isPublished === undefined || req.body?.isPublished === null
      ? undefined
      : req.body.isPublished
        ? 1
        : 0

  if (priceCitizen !== undefined && Number.isNaN(priceCitizen)) {
    res.status(400).json({ success: false, error: 'invalid_price' })
    return
  }
  if (priceMilitary !== undefined && Number.isNaN(priceMilitary)) {
    res.status(400).json({ success: false, error: 'invalid_price' })
    return
  }

  const now = new Date().toISOString()

  db.prepare(
    `
    UPDATE parts SET
      name = COALESCE(@name, name),
      sku = COALESCE(@sku, sku),
      description = COALESCE(@description, description),
      price_citizen = COALESCE(@priceCitizen, price_citizen),
      price_military = COALESCE(@priceMilitary, price_military),
      category_id = COALESCE(@categoryId, category_id),
      is_available = COALESCE(@isAvailable, is_available),
      is_published = COALESCE(@isPublished, is_published),
      updated_at = @now
    WHERE id = @id
  `,
  ).run({
    id,
    name: name ?? null,
    sku: sku ?? null,
    description: description ?? null,
    priceCitizen: priceCitizen ?? null,
    priceMilitary: priceMilitary ?? null,
    categoryId: categoryId ?? null,
    isAvailable: isAvailable ?? null,
    isPublished: isPublished ?? null,
    now,
  })

  res.json({ success: true })
})

router.delete('/:id', (req: Request, res: Response) => {
  const id = req.params.id
  db.prepare('DELETE FROM parts WHERE id = ?').run(id)
  res.json({ success: true })
})

export default router

