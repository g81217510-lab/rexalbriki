import { Router, type Request, type Response } from 'express'
import jwt from 'jsonwebtoken'

const router = Router()

router.post('/login', (req: Request, res: Response) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : ''
  if (!password) {
    res.status(400).json({ success: false, error: 'missing_password' })
    return
  }

  const adminPassword = process.env.ADMIN_PASSWORD
  if (!adminPassword) {
    res.status(500).json({ success: false, error: 'server_misconfigured' })
    return
  }

  if (password !== adminPassword) {
    res.status(401).json({ success: false, error: 'invalid_credentials' })
    return
  }

  const secret = process.env.JWT_SECRET || 'dev_secret_change_me'
  const token = jwt.sign({ role: 'admin' }, secret, { expiresIn: '7d' })

  res.json({ success: true, token })
})

export default router

