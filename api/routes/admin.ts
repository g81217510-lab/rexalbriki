import { requireAdmin } from '../middleware/requireAdmin'
import { Router } from 'express'
import adminAuth from './adminAuth'
import adminCategories from './adminCategories'
import adminParts from './adminParts'
import adminSettings from './adminSettings'

const router = Router()

router.use('/auth', adminAuth)
router.use(requireAdmin)
router.use('/settings', adminSettings)
router.use('/categories', adminCategories)
router.use('/parts', adminParts)

export default router

