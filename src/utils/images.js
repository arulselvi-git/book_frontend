export function getImageUrl(image) {
  const apiBase = process.env.REACT_APP_API_BASE || 'http://localhost:5000';
  if (!image) return '';
  if (image.startsWith('http://') || image.startsWith('https://')) return image;
  if (image.startsWith('/')) return `${apiBase}${image}`;
  return `${apiBase}/${image}`;
}
