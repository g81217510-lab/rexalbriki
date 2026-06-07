import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

type AdminJwtPayload = {
  role: 'admin'
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const auth = req.headers.authorization
  const token = auth?.startsWith('Bearer ') ? auth.slice('Bearer '.length) : undefined

  if (!token) {
    res.status(401).json({ success: false, error: 'unauthorized' })
    return
  }

  const secret = process.env.JWT_SECRET || 'dev_secret_change_me'

  try {
    const payload = jwt.verify(token, secret) as AdminJwtPayload
    if (payload.role !== 'admin') {
      res.status(403).json({ success: false, error: 'forbidden' })
      return
    }
    next()
  } catch {
    res.status(401).json({ success: false, error: 'unauthorized' })
  }
}

