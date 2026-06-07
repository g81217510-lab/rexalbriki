import type { Category, Part, PublicPartResponse, PublicPartsResponse } from '@shared/types'

async function fetchJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init)
  const contentType = res.headers.get('content-type') || ''
  let data: (T & { success?: boolean; error?: string }) | null = null

  if (contentType.includes('application/json')) {
    try {
      data = (await res.json()) as T & { success?: boolean; error?: string }
    } catch {
      data = null
    }
  } else {
    const text = await res.text().catch(() => '')
    if (text) {
      try {
        data = JSON.parse(text) as T & { success?: boolean; error?: string }
      } catch {
        data = null
      }
    }
  }

  if (!res.ok) {
    throw new Error(data?.error || 'request_failed')
  }
  if (!data) {
    throw new Error('api_unavailable')
  }
  return data as T
}

export async function getPublicCategories(): Promise<Category[]> {
  const res = await fetchJson<{ success: true; items: Category[] }>('/api/public/categories')
  return res.items
}

export async function getPublicParts(params: {
  search?: string
  categoryId?: string
  page?: number
  pageSize?: number
}): Promise<PublicPartsResponse> {
  const usp = new URLSearchParams()
  if (params.search) usp.set('search', params.search)
  if (params.categoryId) usp.set('categoryId', params.categoryId)
  if (params.page) usp.set('page', String(params.page))
  if (params.pageSize) usp.set('pageSize', String(params.pageSize))
  return fetchJson<PublicPartsResponse>(`/api/public/parts?${usp.toString()}`)
}

export async function getPublicPart(id: string): Promise<PublicPartResponse> {
  return fetchJson<PublicPartResponse>(`/api/public/parts/${encodeURIComponent(id)}`)
}

export async function getPriceNotice(): Promise<{ value: string; updatedAt: string | null }> {
  return fetchJson<{ success: true; value: string; updatedAt: string | null }>(
    '/api/public/settings/price-notice',
  )
}

export async function getFooterText(): Promise<{ value: string; updatedAt: string | null }> {
  return fetchJson<{ success: true; value: string; updatedAt: string | null }>(
    '/api/public/settings/footer-text',
  )
}

export async function adminLogin(password: string): Promise<string> {
  const res = await fetchJson<{ success: true; token: string }>('/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  })
  return res.token
}

function adminHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
}

export async function adminGetCategories(token: string): Promise<Category[]> {
  const res = await fetchJson<{ success: true; items: Category[] }>('/api/admin/categories', {
    headers: adminHeaders(token),
  })
  return res.items
}

export async function adminCreateCategory(
  token: string,
  payload: { name: string; sortOrder: number; isActive: boolean },
): Promise<string> {
  const res = await fetchJson<{ success: true; id: string }>('/api/admin/categories', {
    method: 'POST',
    headers: adminHeaders(token),
    body: JSON.stringify(payload),
  })
  return res.id
}

export async function adminUpdateCategory(
  token: string,
  id: string,
  patch: Partial<{ name: string; sortOrder: number; isActive: boolean }>,
): Promise<void> {
  await fetchJson<{ success: true }>(`/api/admin/categories/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: adminHeaders(token),
    body: JSON.stringify(patch),
  })
}

export async function adminDeleteCategory(token: string, id: string): Promise<void> {
  await fetchJson<{ success: true }>(`/api/admin/categories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: adminHeaders(token),
  })
}

export async function adminGetParts(token: string, params?: { search?: string; categoryId?: string }): Promise<Part[]> {
  const usp = new URLSearchParams()
  if (params?.search) usp.set('search', params.search)
  if (params?.categoryId) usp.set('categoryId', params.categoryId)
  const q = usp.toString()
  const res = await fetchJson<{ success: true; items: Part[] }>(`/api/admin/parts${q ? `?${q}` : ''}`, {
    headers: adminHeaders(token),
  })
  return res.items
}

export async function adminCreatePart(
  token: string,
  payload: Pick<
    Part,
    'name' | 'sku' | 'description' | 'priceCitizen' | 'priceMilitary' | 'categoryId' | 'isAvailable' | 'isPublished'
  >,
): Promise<string> {
  const res = await fetchJson<{ success: true; id: string }>('/api/admin/parts', {
    method: 'POST',
    headers: adminHeaders(token),
    body: JSON.stringify(payload),
  })
  return res.id
}

export async function adminUpdatePart(
  token: string,
  id: string,
  patch: Partial<
    Pick<
      Part,
      'name' | 'sku' | 'description' | 'priceCitizen' | 'priceMilitary' | 'categoryId' | 'isAvailable' | 'isPublished'
    >
  >,
): Promise<void> {
  await fetchJson<{ success: true }>(`/api/admin/parts/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: adminHeaders(token),
    body: JSON.stringify(patch),
  })
}

export async function adminDeletePart(token: string, id: string): Promise<void> {
  await fetchJson<{ success: true }>(`/api/admin/parts/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: adminHeaders(token),
  })
}

export async function adminGetSettings(
  token: string,
): Promise<{ priceNotice: string; footerText: string; updatedAt: string | null }> {
  return fetchJson<{ success: true; priceNotice: string; footerText: string; updatedAt: string | null }>(
    '/api/admin/settings',
    {
      headers: adminHeaders(token),
    },
  )
}

export async function adminUpdateSettings(
  token: string,
  patch: { priceNotice: string; footerText: string },
): Promise<void> {
  await fetchJson<{ success: true }>('/api/admin/settings', {
    method: 'PATCH',
    headers: adminHeaders(token),
    body: JSON.stringify(patch),
  })
}

