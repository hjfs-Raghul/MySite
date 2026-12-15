// Minimal YAML front-matter parser covering what the CMS writes:
// scalars, quoted strings, booleans, inline arrays, block lists of scalars, and | / > block scalars.
// Intentionally small: content files avoid nested objects (structured data lives in JSON files).

function parseScalar(raw) {
  const v = raw.trim();
  if (v === '' || v === '~' || v === 'null') return '';
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v.startsWith('"') && v.endsWith('"') && v.length >= 2) {
    try {
      return JSON.parse(v);
    } catch {
      return v.slice(1, -1);
    }
  }
  if (v.startsWith("'") && v.endsWith("'") && v.length >= 2) return v.slice(1, -1).replace(/''/g, "'");
  if (v.startsWith('[') && v.endsWith(']')) return splitInline(v.slice(1, -1)).map(parseScalar);
  return v;
}

function splitInline(s) {
  const parts = [];
  let cur = '';
  let q = null;
  for (const ch of s) {
    if (q) {
      cur += ch;
      if (ch === q) q = null;
    } else if (ch === '"' || ch === "'") {
      q = ch;
      cur += ch;
    } else if (ch === ',') {
      parts.push(cur);
      cur = '';
    } else cur += ch;
  }
  if (cur.trim() !== '') parts.push(cur);
  return parts.map((p) => p.trim());
}

export function parseYaml(src) {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const out = {};
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) {
      i++;
      continue;
    }
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) {
      i++;
      continue;
    }
    const [, key, rest] = m;
    i++;
    const block = rest.match(/^([|>])([+-]?)$/);
    if (block) {
      const body = [];
      while (i < lines.length && (lines[i].trim() === '' || /^\s+/.test(lines[i]))) {
        body.push(lines[i]);
        i++;
      }
      const indent = Math.min(...body.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length), Infinity);
      const stripped = body.map((l) => (l.trim() ? l.slice(indent === Infinity ? 0 : indent) : ''));
      let text;
      if (block[1] === '|') text = stripped.join('\n');
      else text = stripped.join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 ');
      text = text.replace(/\n+$/, '');
      out[key] = block[2] === '+' ? text + '\n' : text;
      continue;
    }
    if (rest === '') {
      const list = [];
      while (i < lines.length && /^\s*-\s+/.test(lines[i])) {
        list.push(parseScalar(lines[i].replace(/^\s*-\s+/, '')));
        i++;
      }
      out[key] = list.length ? list : '';
      continue;
    }
    out[key] = parseScalar(rest);
  }
  return out;
}

export function parseFrontMatter(text) {
  const src = text.replace(/^﻿/, '');
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: src };
  return { data: parseYaml(m[1]), body: m[2] };
}
