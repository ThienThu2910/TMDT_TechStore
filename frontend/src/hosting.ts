const setting = document.querySelector<HTMLMetaElement>('meta[name="techstore-api-origin"]')
const value = setting?.content.trim().replace(/\/$/, '') ?? ''
export const hostingOrigin = URL.canParse(value) && new URL(value).protocol === 'https:' &&
  new URL(value).origin === value ? value : ''
export const missingHostingOrigin = Boolean(setting && !hostingOrigin)
