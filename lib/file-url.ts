/**
 * The bucket is private: visitors get its files from this site, at /api/files/<key>
 * (app/api/files/[...key]/route.ts).
 */
export const FILES_PATH = '/api/files'

/** Folders of the bucket that visitors may read. Anything else in the bucket stays private. */
export const PUBLIC_FOLDERS = [
  'blog-images',
  'content-images',
  'project-images',
  'resume',
  'temp-images', // the cover image stays here if moving it to its final place fails
]

export function getFileUrl(key: string): string {
  return `${FILES_PATH}/${key.split('/').map(encodeURIComponent).join('/')}`
}

/** Files saved before the move to Object Storage have the address of the old MinIO in the database. */
const OLD_ADDRESS = /https?:\/\/minio-api\.3027622\.siliconpin\.com\/portfolio(?=\/)/g

/** Replaces old MinIO addresses anywhere in a value: a URL, HTML, or the editor's blocks. */
export function replaceOldAddresses<T>(value: T): T {
  if (typeof value === 'string') return value.replace(OLD_ADDRESS, FILES_PATH) as T
  if (Array.isArray(value)) return value.map(replaceOldAddresses) as T
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, replaceOldAddresses(item)])
    ) as T
  }
  return value
}
