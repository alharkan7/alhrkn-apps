export function previewUrl(value: string): string | undefined {
  try {
    const url = new URL(value, 'https://preview.invalid');
    if ((url.protocol === 'http:' || url.protocol === 'https:') && !url.username && !url.password) {
      return encodeURI(value).replace(/%25([0-9a-f]{2})/gi, '%$1');
    }
    if (url.protocol === 'blob:' && /^https?:$/.test(new URL(url.pathname).protocol)) return encodeURI(url.href).replace(/%25([0-9a-f]{2})/gi, '%$1');
    if (/^data:image\/(?:png|jpeg|gif|webp|avif|bmp);base64,[a-z0-9+/=]+$/i.test(value)) {
      return encodeURI(value);
    }
  } catch {
    return undefined;
  }
}
