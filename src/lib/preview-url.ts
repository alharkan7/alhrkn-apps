export function previewUrl(value: string): string | undefined {
  try {
    const url = new URL(value, 'https://preview.invalid');
    if ((url.protocol === 'http:' || url.protocol === 'https:') && !url.username && !url.password) {
      return value;
    }
    if (url.protocol === 'blob:' && /^https?:$/.test(new URL(url.pathname).protocol)) return url.href;
    if (/^data:image\/(?:png|jpeg|gif|webp|avif|bmp);base64,[a-z0-9+/=]+$/i.test(value)) {
      return value;
    }
  } catch {
    return undefined;
  }
}
