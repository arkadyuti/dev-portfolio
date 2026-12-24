import { Readable } from 'stream'
import { NextRequest, NextResponse } from 'next/server'
import { minioClient } from '@/lib/minio'
import { PUBLIC_FOLDERS } from '@/lib/file-url'
import { logger } from '@/lib/logger'

// Types a browser may show as a page of this site. Others (SVG or HTML could run scripts) are downloaded when
// opened; an <img> shows them all the same.
const INLINE_TYPES = [
  'image/avif',
  'image/gif',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]

/** Serves a file of the private bucket. */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ key: string[] }> }
) {
  const { key } = await params
  if (key.length < 2 || !PUBLIC_FOLDERS.includes(key[0])) {
    return new NextResponse('Not found', { status: 404 })
  }

  try {
    const client = minioClient()
    const bucketName = process.env.MINIO_IMAGE_BUCKET!
    const fileName = key.join('/')
    const { size, metaData } = await client.statObject(bucketName, fileName)
    const type = metaData['content-type'] || 'application/octet-stream'
    const file = await client.getObject(bucketName, fileName)

    return new NextResponse(Readable.toWeb(file) as ReadableStream, {
      headers: {
        'Content-Type': type,
        'Content-Length': String(size),
        'Content-Disposition': INLINE_TYPES.includes(type) ? 'inline' : 'attachment',
        // A new upload gets a new name, so a file never changes
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch (error) {
    const code = (error as { code?: string }).code
    if (code === 'NotFound' || code === 'NoSuchKey') {
      return new NextResponse('Not found', { status: 404 })
    }
    logger.error('Failed to serve file', error)
    return new NextResponse('Failed to load file', { status: 502 })
  }
}
