import { Router, type Request, type Response } from 'express'
import { db, type DbCategoryRow, type DbPartRow } from '../db'

const router = Router()

router.get('/categories', (req: Request, res: Response) => {
  const rows = db
    .prepare(
      'SELECT id, name, sort_order, is_active, created_at, updated_at FROM categories WHERE is_active = 1 ORDER BY sort_order ASC, name ASC',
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

router.get('/settings/price-notice', (req: Request, res: Response) => {
  const row = db
    .prepare('SELECT key, value, updated_at FROM settings WHERE key = ?')
    .get('price_notice') as { key: string; value: string; updated_at: string } | undefined

  res.json({
    success: true,
    value: row?.value || '',
    updatedAt: row?.updated_at || null,
  })
})

router.get('/settings/footer-text', (req: Request, res: Response) => {
  const row = db
    .prepare('SELECT key, value, updated_at FROM settings WHERE key = ?')
    .get('footer_text') as { key: string; value: string; updated_at: string } | undefined

  res.json({
    success: true,
    value: row?.value || '',
    updatedAt: row?.updated_at || null,
  })
})

router.get('/parts', (req: Request, res: Response) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
  const categoryId = typeof req.query.categoryId === 'string' ? req.query.categoryId.trim() : ''
  const page = Math.max(1, Number(req.query.page || 1))
  const pageSize = Math.min(50, Math.max(6, Number(req.query.pageSize || 18)))
  const offset = (page - 1) * pageSize

  const where: string[] = ['p.is_published = 1']
  const params: Record<string, string | number> = {}

  if (categoryId) {
    where.push('p.category_id = @categoryId')
    params.categoryId = categoryId
  }

  if (search) {
    where.push('(p.name LIKE @q OR p.sku LIKE @q)')
    params.q = `%${search}%`
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : ''

  const totalRow = db
    .prepare(
      `
      SELECT COUNT(*) as count
      FROM parts p
      ${whereSql}
    `,
    )
    .get(params) as { count: number }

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
      LIMIT @limit OFFSET @offset
    `,
    )
    .all({ ...params, limit: pageSize, offset }) as (DbPartRow & { category_name: string })[]

  res.json({
    success: true,
    page,
    pageSize,
    total: totalRow.count,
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

router.get('/parts/:id', (req: Request, res: Response) => {
  const id = req.params.id
  const row = db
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
      WHERE p.id = ?
      LIMIT 1
    `,
    )
    .get(id) as (DbPartRow & { category_name: string }) | undefined

  if (!row || !row.is_published) {
    res.status(404).json({ success: false, error: 'not_found' })
    return
  }

  res.json({
    success: true,
    item: {
      id: row.id,
      name: row.name,
      sku: row.sku || undefined,
      description: row.description || undefined,
      priceCitizen: row.price_citizen,
      priceMilitary: row.price_military,
      currency: row.currency,
      categoryId: row.category_id,
      categoryName: row.category_name,
      isAvailable: Boolean(row.is_available),
      isPublished: Boolean(row.is_published),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    },
  })
})

export default router

