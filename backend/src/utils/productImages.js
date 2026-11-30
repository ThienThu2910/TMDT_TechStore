export const MAX_PRODUCT_IMAGE_BYTES = 5 * 1024 * 1024

const MIME_TYPES = new Map([['image/jpeg', 'jpg'], ['image/png', 'png'], ['image/webp', 'webp']])
const EXTENSIONS = new Map([['jpg', 'jpg'], ['jpeg', 'jpg'], ['png', 'png'], ['webp', 'webp']])
const LOCAL_PRODUCT_IMAGE = /^\/?uploads\/products\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.(jpg|png|webp)$/

function detectedImageType(image) {
  if (image.length >= 3 && image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff) return 'jpg'
  if (image.length >= 8 && image.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'png'
  if (image.length >= 12 && image.toString('ascii', 0, 4) === 'RIFF' && image.toString('ascii', 8, 12) === 'WEBP') return 'webp'
  return null
}

/** Returns the normalized extension only when declared MIME, extension, and file signature agree. */
export function validateProductImage(contentType, declaredExtension, image) {
  const normalizedMime = String(contentType || '').split(';')[0].trim().toLowerCase()
  const normalizedExtension = String(declaredExtension || '').trim().toLowerCase().replace(/^\./, '')
  const expectedType = MIME_TYPES.get(normalizedMime)
  if (!expectedType || EXTENSIONS.get(normalizedExtension) !== expectedType || !Buffer.isBuffer(image) || image.length === 0) return null
  return detectedImageType(image) === expectedType ? expectedType : null
}

export function localProductImageFilename(imageUrl) {
  if (typeof imageUrl !== 'string') return null
  const match = LOCAL_PRODUCT_IMAGE.exec(imageUrl)
  return match ? `${match[1]}.${match[2]}` : null
}
