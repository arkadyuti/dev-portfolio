// @vitest-environment node
import { Readable } from 'stream'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const mockStat = vi.hoisted(() => vi.fn())
const mockGet = vi.hoisted(() => vi.fn())

vi.mock('@/lib/minio', () => ({
  minioClient: () => ({ statObject: mockStat, getObject: mockGet }),
}))
vi.mock('@/lib/logger', () => ({ logger: { error: vi.fn() } }))

import { GET } from './route'

const get = (...key: string[]) =>
  GET(new NextRequest('http://localhost/api/files/x'), { params: Promise.resolve({ key }) })

describe('GET /api/files/[...key]', () => {
  beforeEach(() => {
    mockStat.mockReset().mockResolvedValue({ size: 3, metaData: { 'content-type': 'image/png' } })
    mockGet.mockReset().mockImplementation(async () => Readable.from([Buffer.from('abc')]))
  })

  it('serves a file of a public folder', async () => {
    const res = await get('blog-images', 'a.png')
    expect(res.status).toBe(200)
    expect(await res.text()).toBe('abc')
    expect(res.headers.get('content-type')).toBe('image/png')
    expect(res.headers.get('content-length')).toBe('3')
    expect(res.headers.get('content-disposition')).toBe('inline')
    expect(mockGet).toHaveBeenCalledWith(process.env.MINIO_IMAGE_BUCKET, 'blog-images/a.png')
  })

  it.each([[['a.png']], [['blog-images']], [['private', 'a.png']]])(
    'does not look up %j',
    async (key) => {
      expect((await get(...key)).status).toBe(404)
      expect(mockStat).not.toHaveBeenCalled()
    }
  )

  it.each(['image/svg+xml', 'text/html', undefined])(
    'downloads %s, never shows it',
    async (type) => {
      mockStat.mockResolvedValue({ size: 3, metaData: { 'content-type': type } })
      expect((await get('content-images', 'x')).headers.get('content-disposition')).toBe(
        'attachment'
      )
    }
  )

  it('answers 404 for a missing file and 502 when the storage fails', async () => {
    mockStat.mockRejectedValueOnce(Object.assign(new Error(), { code: 'NotFound' }))
    expect((await get('blog-images', 'gone.png')).status).toBe(404)
    mockStat.mockRejectedValueOnce(Object.assign(new Error(), { code: 'AccessDenied' }))
    expect((await get('blog-images', 'a.png')).status).toBe(502)
  })
})
