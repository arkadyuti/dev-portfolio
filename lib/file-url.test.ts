import { describe, it, expect } from 'vitest'
import { getFileUrl, replaceOldAddresses } from './file-url'

const OLD = 'http://minio-api.3027622.siliconpin.com/portfolio'

describe('getFileUrl', () => {
  it('keeps the folders and encodes the names', () => {
    expect(getFileUrl('blog-images/a b?.png')).toBe('/api/files/blog-images/a%20b%3F.png')
  })
})

describe('replaceOldAddresses', () => {
  it('replaces the old address, http and https', () => {
    expect(replaceOldAddresses(`${OLD}/blog-images/a.webp`)).toBe('/api/files/blog-images/a.webp')
    expect(replaceOldAddresses(`${OLD.replace('http', 'https')}/resume/r.pdf`)).toBe(
      '/api/files/resume/r.pdf'
    )
  })

  it('replaces every address in HTML and in nested editor blocks', () => {
    const html = `<img src="${OLD}/content-images/a.png"><img src="${OLD}/content-images/b.png">`
    expect(replaceOldAddresses(html)).toBe(
      '<img src="/api/files/content-images/a.png"><img src="/api/files/content-images/b.png">'
    )
    const block = (url: string) => [{ type: 'image', props: { url, width: 5 }, children: [null] }]
    expect(replaceOldAddresses(block(`${OLD}/content-images/a.png`))).toEqual(
      block('/api/files/content-images/a.png')
    )
  })

  it('leaves everything else as it is', () => {
    const date = new Date()
    const value = { a: 'https://picsum.photos/1', b: `${OLD}-other/x.png`, c: 1, d: null, date }
    expect(replaceOldAddresses(value)).toEqual(value)
    expect(replaceOldAddresses(value).date).toBe(date)
  })
})
