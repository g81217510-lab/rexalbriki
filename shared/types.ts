export type CustomerTier = 'citizen' | 'military'

export type Category = {
  id: string
  name: string
  sortOrder: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type Part = {
  id: string
  name: string
  sku?: string
  description?: string
  priceCitizen: number
  priceMilitary: number
  currency: string
  categoryId: string
  categoryName: string
  isAvailable: boolean
  isPublished: boolean
  createdAt: string
  updatedAt: string
}

export type PublicPartsResponse = {
  success: true
  page: number
  pageSize: number
  total: number
  items: Part[]
}

export type PublicPartResponse = {
  success: true
  item: Part
}

