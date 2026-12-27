import DOMPurify from 'dompurify';
import { DOMParser as XmlParser, XMLSerializer as XmlSerializer } from '@xmldom/xmldom';
import type { Element as XmlElement } from '@xmldom/xmldom';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const XLINK_NAMESPACE = 'http://www.w3.org/1999/xlink';
const PRESENTATION_PROPERTIES = new Set([
  'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-dasharray',
  'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin', 'stroke-opacity', 'opacity',
  'font-family', 'font-size', 'font-style', 'font-weight', 'letter-spacing',
  'text-anchor', 'dominant-baseline', 'visibility', 'display', 'color',
  'stop-color', 'stop-opacity', 'paint-order', 'transform', 'transform-origin',
]);

function safeStyle(style: string): string {
  return style.split(';').map((declaration) => {
    const colon = declaration.indexOf(':');
    if (colon < 0) return '';
    const name = declaration.slice(0, colon).trim().toLowerCase();
    const value = declaration.slice(colon + 1).trim();
    const fragment = /^url\(\s*#[a-z_][\w.:-]*\s*\)$/i.test(value);
    const plainValue = /^[a-z0-9#.,()+%\s'"-]+$/i.test(value) && !/url\s*\(/i.test(value);
    return PRESENTATION_PROPERTIES.has(name) && (fragment || plainValue) ? `${name}:${value}` : '';
  }).filter(Boolean).join(';');
}

const ALLOWED_TAGS = new Set([
  'svg', 'g', 'defs', 'clippath', 'mask', 'pattern', 'marker', 'symbol', 'use',
  'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon',
  'text', 'tspan', 'textpath',
  'title', 'desc',
  'lineargradient', 'radialgradient', 'stop',
  'filter', 'fedropshadow', 'fegaussianblur', 'feoffset', 'feblend',
  'fecolormatrix', 'fecomponenttransfer', 'fecomposite', 'feconvolvematrix',
  'fediffuselighting', 'fedisplacementmap', 'feflood', 'fefunca', 'fefuncb',
  'fefuncg', 'fefuncr', 'feimage', 'femerge', 'femergenode', 'femorphology',
  'fespecularlighting', 'fetile', 'feturbulence',
  'image',
]);

export function extractSvg(raw: string, allowPartial = false): string | null {
  if (!raw) return null;
  let text = raw.trim();
  // Strip markdown fences if present
  if (text.startsWith('```')) {
    text = text.replace(/^```(?:svg|xml|html)?\s*/i, '').replace(/```\s*$/i, '').trim();
  }
  
  if (allowPartial) {
    const match = text.match(/<svg\b[\s\S]*/i);
    return match ? match[0] : null;
  }

  const match = text.match(/<svg\b[\s\S]*<\/svg>/i);
  return match ? match[0] : null;
}

function filterElement(element: XmlElement, root = false): void {
  for (const attribute of Array.from(element.attributes)) {
    const name = (attribute.localName ?? attribute.name).toLowerCase();
    const value = attribute.value.trim();
    const fragment = /^#[a-z_][\w.:-]*$/i.test(value);
    const raster = /^data:image\/(?:png|jpeg|gif|webp|avif);base64,[a-z0-9+/=]+$/i.test(value);
    const keepNamespace = root && (
      (attribute.name === 'xmlns' && value === SVG_NAMESPACE) ||
      (attribute.name === 'xmlns:xlink' && value === XLINK_NAMESPACE)
    );
    if (keepNamespace) continue;
    if (attribute.name === 'style') {
      const style = safeStyle(value);
      if (style) attribute.value = style;
      else element.removeAttributeNode(attribute);
      continue;
    }
    const remove = name.startsWith('on') ||
      (attribute.namespaceURI !== null && attribute.namespaceURI !== XLINK_NAMESPACE) ||
      (attribute.namespaceURI === XLINK_NAMESPACE && name !== 'href') ||
      ((name === 'href' || name === 'src') && !fragment && !(element.localName === 'image' && raster)) ||
      (name !== 'href' && name !== 'src' && /url\s*\(/i.test(value) &&
        !/^url\(\s*#[a-z_][\w.:-]*\s*\)$/i.test(value));
    if (remove) element.removeAttributeNode(attribute);
  }

  for (const child of Array.from(element.childNodes)) {
    if (child.nodeType === 1) {
      const nested = child as XmlElement;
      if (nested.prefix || (nested.namespaceURI && nested.namespaceURI !== SVG_NAMESPACE) ||
          !ALLOWED_TAGS.has((nested.localName ?? nested.tagName).toLowerCase())) {
        element.removeChild(child);
      } else {
        filterElement(nested);
      }
    } else if (child.nodeType !== 3 && child.nodeType !== 4) {
      element.removeChild(child);
    }
  }
}

export function sanitizeSvg(input: string, allowPartial = false): string {
  let extracted = extractSvg(input, allowPartial);
  if (!extracted) throw new Error('No valid <svg> element found in model output');

  // The HTML parser balances incomplete markup during client-side streaming.
  if (allowPartial && typeof window !== 'undefined') {
    const fragment = DOMPurify.sanitize(extracted, {
      USE_PROFILES: { svg: true, svgFilters: true },
      RETURN_DOM_FRAGMENT: true,
    });
    const partial = fragment?.querySelector('svg');
    if (!partial) throw new Error('No valid <svg> element found in model output');
    extracted = new XMLSerializer().serializeToString(partial);
  }

  const doc = new XmlParser({ onError(level, message) {
    if (level !== 'warning') throw new Error(message);
  } }).parseFromString(extracted, 'image/svg+xml');
  const root = doc.documentElement;
  if (!root || root.tagName.toLowerCase() !== 'svg' ||
      (root.namespaceURI && root.namespaceURI !== SVG_NAMESPACE)) {
    throw new Error('Invalid SVG document');
  }
  filterElement(root, true);
  root.setAttribute('xmlns', SVG_NAMESPACE);
  return new XmlSerializer().serializeToString(root);
}

export function parseJsonLoose(responseText: string): any {
  try {
    return JSON.parse(responseText);
  } catch {
    const match = responseText.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('No JSON object in response');
    try {
      return JSON.parse(match[0]);
    } catch {
      // dynamic import avoided; caller may use jsonrepair
      throw new Error('Failed to parse JSON');
    }
  }
}
