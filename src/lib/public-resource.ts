import { lookup } from 'node:dns/promises';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { isIP } from 'node:net';
import ipaddr from 'ipaddr.js';

const maxDownloadBytes = 25 * 1024 * 1024;
const redirectCodes = new Set([301, 302, 303, 307, 308]);

export function parsePublicResourceUrl(value: string): URL {
  const url = new URL(value);
  if (
    (url.protocol !== 'http:' && url.protocol !== 'https:') ||
    url.username || url.password || url.port
  ) {
    throw new Error('Use a public HTTP or HTTPS URL without credentials or a custom port.');
  }
  return url;
}

export function isVercelBlobUrl(value: string): boolean {
  const url = parsePublicResourceUrl(value);
  return url.protocol === 'https:' &&
    (url.hostname.endsWith('.public.blob.vercel-storage.com') ||
     url.hostname.endsWith('.vercel-blob.com'));
}

/** Download without letting user input select internal network addresses. */
export async function fetchPublicResource(value: string, accept = '*/*'): Promise<Response> {
  const signal = AbortSignal.timeout(20_000);
  let url = parsePublicResourceUrl(value);

  for (let redirects = 0; redirects <= 4; redirects++) {
    const hostname = url.hostname.replace(/^\[|\]$/g, '');
    const family = isIP(hostname);
    const addresses = family ? [{ address: hostname, family }] : await lookup(hostname, { all: true });
    if (!addresses.length ||
        addresses.some(({ address }) => ipaddr.process(address).range() !== 'unicast')) {
      throw new Error('The URL must resolve to a public network address.');
    }

    // Connect to the address we checked while preserving the hostname for HTTP and TLS.
    const { address, family: addressFamily } = addresses[0];
    const request = url.protocol === 'https:' ? httpsRequest : httpRequest;
    const response = await new Promise<Response>((resolve, reject) => {
      const req = request({
        hostname: address,
        family: addressFamily,
        servername: family ? undefined : hostname,
        path: url.pathname + url.search,
        agent: false,
        headers: { Host: url.host, Accept: accept, 'Accept-Encoding': 'identity' },
        signal,
      }, async (res) => {
        try {
          const status = res.statusCode ?? 502;
          const headers = new Headers();
          for (const [key, value] of Object.entries(res.headers)) {
            if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
          }

          if (status < 200 || status >= 300 || status === 204 || status === 205) {
            res.destroy();
            resolve(new Response(null, { status: status < 200 ? 502 : status, headers }));
            return;
          }

          if (Number(res.headers['content-length']) > maxDownloadBytes) {
            res.destroy();
            throw new Error('Remote file exceeds the 25 MB download limit.');
          }

          let size = 0;
          const chunks: Buffer[] = [];
          for await (const chunk of res) {
            size += chunk.length;
            if (size > maxDownloadBytes) throw new Error('Remote file exceeds the 25 MB download limit.');
            chunks.push(chunk);
          }
          resolve(new Response(new Uint8Array(Buffer.concat(chunks)), { status, headers }));
        } catch (error) {
          reject(error);
        }
      });
      req.on('error', reject);
      req.end();
    });

    const location = response.headers.get('location');
    if (!redirectCodes.has(response.status) || !location) return response;
    url = parsePublicResourceUrl(new URL(location, url).href);
  }
  throw new Error('Remote file exceeded the redirect limit.');
}
