import test from 'node:test'
import assert from 'node:assert/strict'
import { localProductImageFilename, MAX_PRODUCT_IMAGE_BYTES, validateProductImage } from '../src/utils/productImages.js'

const signature = {
  jpg: Buffer.from([0xff, 0xd8, 0xff, 0x00]),
  png: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0x00]),
  webp: Buffer.from('RIFF0000WEBP', 'ascii'),
}

test('accepts only matching supported extensions, MIME types, and file signatures', () => {
  assert.equal(validateProductImage('image/jpeg', 'jpg', signature.jpg), 'jpg')
  assert.equal(validateProductImage('image/jpeg', 'jpeg', signature.jpg), 'jpg')
  assert.equal(validateProductImage('image/png', 'png', signature.png), 'png')
  assert.equal(validateProductImage('image/webp', 'webp', signature.webp), 'webp')
  assert.equal(validateProductImage('image/png', 'jpg', signature.png), null)
  assert.equal(validateProductImage('image/jpeg', 'jpg', Buffer.from('<?php echo 1; ?>')), null)
  assert.equal(validateProductImage('text/html', 'html', Buffer.from('<html>')), null)
})

test('uses the five-megabyte upload limit', () => {
  assert.equal(MAX_PRODUCT_IMAGE_BYTES, 5 * 1024 * 1024)
})

test('accepts only generated product paths for local-file cleanup', () => {
  const image = 'uploads/products/123e4567-e89b-12d3-a456-426614174000.webp'
  assert.equal(localProductImageFilename(image), '123e4567-e89b-12d3-a456-426614174000.webp')
  assert.equal(localProductImageFilename('/uploads/products/123e4567-e89b-12d3-a456-426614174000.jpg'), '123e4567-e89b-12d3-a456-426614174000.jpg')
  assert.equal(localProductImageFilename('uploads/products/../../outside.php'), null)
  assert.equal(localProductImageFilename('https://example.com/image.jpg'), null)
})
