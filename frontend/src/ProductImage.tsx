import { forwardRef, type ImgHTMLAttributes } from 'react'
import { hostingOrigin } from './hosting'

export const PRODUCT_IMAGE_PLACEHOLDER = '/product-placeholder.svg'

export const productPhotoCredits: Record<string, { author: string; source: string; license?: string }> = {
  '/uploads/products/62ec8844-e625-5254-bc96-056488f56338.jpg': {
    author: 'Miranda / iFixit',
    source: 'https://www.ifixit.com/Guide/Sony+WH-1000XM5+Earpads+Replacement/172358',
    license: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
  },
  '/uploads/products/e3b9bec5-4d4f-581a-9580-1620227e3052.jpg': {
    author: 'Samsung Electronics / Samsung Newsroom Korea',
    source: 'https://news.samsung.com/kr/세상과-소통하는-방식을-혁신하는-새로운-ai폰의-시',
  },
  '/uploads/products/7549f89a-1abd-5f28-a925-6ba0722932b2.jpg': {
    author: 'Samsung Electronics / Samsung Newsroom Korea',
    source: 'https://news.samsung.com/kr/삼성전자-보도자료-삼성전자-갤럭시-탭-s9-fe·갤럭시',
  },
}

export function productImageSrc(value?: string | null) {
  const image = typeof value === 'string' ? value.trim() : ''
  if (/^https?:\/\//i.test(image)) return image
  if (/^\/?uploads\/products\/[a-z0-9-]+\.(jpg|jpeg|png|webp)$/i.test(image)) {
    return image.startsWith('/') ? image : `/${image}`
  }
  return PRODUCT_IMAGE_PLACEHOLDER
}

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { src?: string | null }

const ProductImage = forwardRef<HTMLImageElement, Props>(function ProductImage({ src, onError, style, ...props }, ref) {
  const url = productImageSrc(src)
  return <img {...props} ref={ref} src={url.startsWith('/uploads/') ? hostingOrigin + url : url} style={{ ...style, objectFit: 'contain', objectPosition: 'center' }} onError={(event) => {
    if (!event.currentTarget.src.endsWith(PRODUCT_IMAGE_PLACEHOLDER)) {
      event.currentTarget.src = PRODUCT_IMAGE_PLACEHOLDER
    }
    onError?.(event)
  }} />
})

export default ProductImage
