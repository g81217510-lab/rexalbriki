import { Router, type Request, type Response } from 'express'
import { db } from '../db'

const router = Router()

router.get('/', (req: Request, res: Response) => {
  const priceRow = db
    .prepare('SELECT key, value, updated_at FROM settings WHERE key = ?')
    .get('price_notice') as { key: string; value: string; updated_at: string } | undefined
  const footerRow = db
    .prepare('SELECT key, value, updated_at FROM settings WHERE key = ?')
    .get('footer_text') as { key: string; value: string; updated_at: string } | undefined

  res.json({
    success: true,
    priceNotice: priceRow?.value || '',
    footerText: footerRow?.value || '',
    updatedAt: priceRow?.updated_at || footerRow?.updated_at || null,
  })
})

router.patch('/', (req: Request, res: Response) => {
  const priceNotice = typeof req.body?.priceNotice === 'string' ? req.body.priceNotice : ''
  const footerText = typeof req.body?.footerText === 'string' ? req.body.footerText : ''
  const now = new Date().toISOString()

  db.prepare(
    'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at',
  ).run('price_notice', priceNotice, now)

  db.prepare(
    'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at',
  ).run('footer_text', footerText, now)

  res.json({ success: true })
})

export default router

