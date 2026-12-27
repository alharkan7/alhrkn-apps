import { Parser } from 'htmlparser2';

/** Extract plain text from an HTML fragment for display and text exports. */
export function htmlToText(html: string): string {
  let result = '';
  let skip = 0;
  const parser = new Parser({
    onopentag(name) {
      if (name === 'script' || name === 'style') skip++;
    },
    onclosetag(name) {
      if (name === 'script' || name === 'style') skip--;
    },
    ontext(text) {
      if (!skip) result += text;
    },
  });
  parser.end(html);
  return result;
}
