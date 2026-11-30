import { forwardRef, type ImgHTMLAttributes } from 'react'

export const PRODUCT_IMAGE_PLACEHOLDER = '/product-placeholder.svg'

export function productImageSrc(value?: string | null) {
  const image = typeof value === 'string' ? value.trim() : ''
  if (/^https?:\/\//i.test(image)) return image
  if (/^\/?uploads\/products\/[a-z0-9-]+\.(jpg|jpeg|png|webp)$/i.test(image)) {
    return image.startsWith('/') ? image : `/${image}`
  }
  return PRODUCT_IMAGE_PLACEHOLDER
}

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src?: string | null }

const ProductImage = forwardRef<HTMLImageElement, Props>(function ProductImage({ src, onError, ...props }, ref) {
  return <img {...props} ref={ref} src={productImageSrc(src)} onError={(event) => {
    if (!event.currentTarget.src.endsWith(PRODUCT_IMAGE_PLACEHOLDER)) {
      event.currentTarget.src = PRODUCT_IMAGE_PLACEHOLDER
    }
    onError?.(event)
  }} />
})

export default ProductImage
