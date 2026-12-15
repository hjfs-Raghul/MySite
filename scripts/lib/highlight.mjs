// Build-time syntax highlighter. Small and approximate on purpose: no client-side JS needed.
import { esc } from './util.mjs';

const KW = {
  js: 'const let var function return if else for while of in new class extends import from export default async await try catch throw switch case break continue typeof null true false undefined this',
  java: 'public private protected static final class interface extends implements new return if else for while import package void int long double boolean char var null true false try catch throw throws this super enum',
  py: 'def class return if elif else for while in import from as with try except raise lambda None True False and or not pass yield',
  sh: 'if then else fi for do done while case esac function echo export cd',
  yaml: 'true false null',
  json: 'true false null',
};
const ALIAS = { javascript: 'js', ts: 'js', typescript: 'js', jsx: 'js', python: 'py', bash: 'sh', shell: 'sh', yml: 'yaml' };

export function highlight(code, lang = '') {
  let key = String(lang).toLowerCase();
  key = ALIAS[key] || key;
  if (!['js', 'java', 'py', 'sh', 'yaml', 'json', 'css'].includes(key)) return esc(code);

  const hashComments = ['py', 'sh', 'yaml'].includes(key);
  const slashComments = ['js', 'java', 'css'].includes(key);
  const comment = hashComments ? '#[^\\n]*' : slashComments ? '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/' : '(?!)';
  const re = new RegExp(
    `(${comment})|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`(?:\\\\.|[^\`\\\\])*\`)|(\\b\\d+(?:\\.\\d+)?\\b)|([A-Za-z_$][\\w$-]*)`,
    'g',
  );
  const kws = new Set((KW[key] || '').split(' '));
  let out = '';
  let last = 0;
  let m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const [tok, com, str, num, id] = m;
    if (com) out += `<span class="tk-c">${esc(tok)}</span>`;
    else if (str) out += `<span class="tk-s">${esc(tok)}</span>`;
    else if (num) out += `<span class="tk-n">${esc(tok)}</span>`;
    else if (id) {
      if (kws.has(id)) out += `<span class="tk-k">${esc(id)}</span>`;
      else if (code[re.lastIndex] === '(') out += `<span class="tk-f">${esc(id)}</span>`;
      else if (key === 'java' && /^[A-Z]/.test(id)) out += `<span class="tk-t">${esc(id)}</span>`;
      else out += esc(id);
    }
    last = m.index + tok.length;
  }
  return out + esc(code.slice(last));
}
