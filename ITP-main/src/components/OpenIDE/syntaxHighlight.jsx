import React from 'react';

const KEYWORDS_BY_LANG = {
  python: new Set([
    'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and',
    'or', 'import', 'from', 'as', 'class', 'pass', 'break', 'continue', 'try',
    'except', 'finally', 'with', 'lambda', 'yield', 'True', 'False', 'None',
    'print', 'range', 'len', 'enumerate',
  ]),
  java: new Set([
    'public', 'private', 'protected', 'class', 'interface', 'extends', 'implements',
    'static', 'final', 'void', 'int', 'long', 'double', 'float', 'boolean', 'char',
    'String', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case',
    'break', 'continue', 'new', 'import', 'package', 'try', 'catch', 'throw',
    'true', 'false', 'null', 'System',
  ]),
  c: new Set([
    'int', 'long', 'short', 'float', 'double', 'char', 'void', 'unsigned', 'signed',
    'const', 'static', 'struct', 'typedef', 'enum', 'return', 'if', 'else', 'for',
    'while', 'do', 'switch', 'case', 'break', 'continue', 'sizeof', 'NULL', 'printf',
    'scanf',
  ]),
  cpp: new Set([
    'int', 'long', 'short', 'float', 'double', 'char', 'bool', 'void', 'auto',
    'const', 'static', 'class', 'struct', 'public', 'private', 'protected',
    'using', 'namespace', 'std', 'return', 'if', 'else', 'for', 'while', 'do',
    'switch', 'case', 'break', 'continue', 'new', 'delete', 'true', 'false',
    'nullptr', 'cout', 'cin', 'endl', 'vector', 'string',
  ]),
  javascript: new Set([
    'function', 'const', 'let', 'var', 'return', 'if', 'else', 'for', 'while',
    'do', 'switch', 'case', 'break', 'continue', 'new', 'class', 'extends',
    'import', 'export', 'default', 'try', 'catch', 'finally', 'throw', 'async',
    'await', 'true', 'false', 'null', 'undefined', 'console', 'Map', 'Set', 'JSON',
  ]),
};

/**
 * Lightweight zero-dependency tokenizer for Open IDE syntax highlighting.
 * Returns React elements matching the exact character sequence of `code`.
 */
export function renderHighlightedCode(code, langId) {
  if (!code) return null;

  const normalizedLang = KEYWORDS_BY_LANG[langId] ? langId : 'javascript';
  const keywords = KEYWORDS_BY_LANG[normalizedLang];
  const isPython = normalizedLang === 'python';
  const isCStyle = !isPython;

  const tokens = [];
  let i = 0;
  const len = code.length;

  while (i < len) {
    const ch = code[i];

    // Python # comment
    if (isPython && ch === '#') {
      const end = code.indexOf('\n', i);
      const slice = end === -1 ? code.slice(i) : code.slice(i, end);
      tokens.push(
        <span key={i} className="tok-cmt">
          {slice}
        </span>
      );
      i += slice.length;
      continue;
    }

    // C/C++ preprocessor (#include, #define)
    if ((normalizedLang === 'c' || normalizedLang === 'cpp') && ch === '#') {
      const end = code.indexOf('\n', i);
      const slice = end === -1 ? code.slice(i) : code.slice(i, end);
      tokens.push(
        <span key={i} className="tok-prep">
          {slice}
        </span>
      );
      i += slice.length;
      continue;
    }

    // C-style // line comment
    if (isCStyle && ch === '/' && code[i + 1] === '/') {
      const end = code.indexOf('\n', i);
      const slice = end === -1 ? code.slice(i) : code.slice(i, end);
      tokens.push(
        <span key={i} className="tok-cmt">
          {slice}
        </span>
      );
      i += slice.length;
      continue;
    }

    // C-style /* ... */ block comment
    if (isCStyle && ch === '/' && code[i + 1] === '*') {
      const end = code.indexOf('*/', i + 2);
      const slice = end === -1 ? code.slice(i) : code.slice(i, end + 2);
      tokens.push(
        <span key={i} className="tok-cmt">
          {slice}
        </span>
      );
      i += slice.length;
      continue;
    }

    // Strings: "...", '...', or `...`
    if (ch === '"' || ch === "'" || (normalizedLang === 'javascript' && ch === '`')) {
      const quote = ch;
      let j = i + 1;
      while (j < len) {
        if (code[j] === '\\') {
          j += 2;
          continue;
        }
        if (code[j] === quote) {
          j += 1;
          break;
        }
        if (quote !== '`' && code[j] === '\n') {
          break;
        }
        j += 1;
      }
      const slice = code.slice(i, j);
      tokens.push(
        <span key={i} className="tok-str">
          {slice}
        </span>
      );
      i = j;
      continue;
    }

    // Numbers
    if (ch >= '0' && ch <= '9') {
      let j = i + 1;
      while (j < len && /[0-9.xXa-fA-F]/.test(code[j])) {
        j += 1;
      }
      const slice = code.slice(i, j);
      tokens.push(
        <span key={i} className="tok-num">
          {slice}
        </span>
      );
      i = j;
      continue;
    }

    // Identifiers / Keywords
    if (/[a-zA-Z_$]/.test(ch)) {
      let j = i + 1;
      while (j < len && /[a-zA-Z0-9_$]/.test(code[j])) {
        j += 1;
      }
      const word = code.slice(i, j);
      if (keywords.has(word)) {
        tokens.push(
          <span key={i} className="tok-kw">
            {word}
          </span>
        );
      } else if (code[j] === '(') {
        tokens.push(
          <span key={i} className="tok-fn">
            {word}
          </span>
        );
      } else {
        tokens.push(word);
      }
      i = j;
      continue;
    }

    // Plain characters (consume run of non-token chars for fewer spans)
    let j = i + 1;
    while (
      j < len &&
      !/[a-zA-Z0-9_$"#/`']/.test(code[j])
    ) {
      j += 1;
    }
    tokens.push(code.slice(i, j));
    i = j;
  }

  return tokens;
}
