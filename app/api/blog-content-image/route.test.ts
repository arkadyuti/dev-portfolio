import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const mockGetCurrentUser = vi.hoisted(() => vi.fn())
const mockUploadFile = vi.hoisted(() => vi.fn())

vi.mock('@/lib/auth/helpers', () => ({ getCurrentUser: mockGetCurrentUser }))
vi.mock('@/lib/minio', () => ({ uploadFile: mockUploadFile }))
vi.mock('@/lib/image-utils', () => ({ processImage: async (image: Buffer) => image }))
vi.mock('@/lib/logger', () => ({ logger: { error: vi.fn() } }))

import { POST } from './route'

function makeRequest() {
  const file = new File(['abc'], 'photo.png', { type: 'image/png' })
  file.arrayBuffer = async () => new TextEncoder().encode('abc').buffer as ArrayBuffer // not in jsdom
  const req = new NextRequest('http://localhost/api/blog-content-image', { method: 'POST' })
  req.formData = async () => ({ get: () => file }) as unknown as FormData
  return req
}

describe('POST /api/blog-content-image', () => {
  beforeEach(() => {
    mockGetCurrentUser.mockReset()
    mockUploadFile.mockReset()
  })

  it('refuses visitors who are not signed in', async () => {
    mockGetCurrentUser.mockResolvedValue(null)
    expect((await POST(makeRequest())).status).toBe(401)
    expect(mockUploadFile).not.toHaveBeenCalled()
  })

  it('stores the image and returns its address on this site', async () => {
    mockGetCurrentUser.mockResolvedValue({ id: 'u1' })
    const res = await POST(makeRequest())
    expect(res.status).toBe(200)
    const { data } = await res.json()
    expect(data.url).toMatch(/^\/api\/files\/content-images\/content_[0-9a-f-]+\.png$/)
    expect(mockUploadFile.mock.calls[0][1]).toBe(data.filename)
  })
})
