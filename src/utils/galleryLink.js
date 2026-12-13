export function getGalleryUrl(slug) {
  const url = new URL(window.location.href)
  url.search = ''
  url.hash = '/gallery/' + encodeURIComponent(slug)
  return url.href
}
