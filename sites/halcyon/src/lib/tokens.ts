// A tiny tokenizer for the code samples. It never drops text: joining the tokens gives back the source.

export type Language = 'curl' | 'typescript' | 'python' | 'json';

export type TokenKind = 'keyword' | 'string' | 'number' | 'comment' | 'punct' | 'ident' | 'space' | 'flag' | 'fn' | 'key';

export interface Token {
  readonly kind: TokenKind;
  readonly text: string;
}

interface LanguageSpec {
  readonly comment: RegExp | null;
  readonly strings: readonly RegExp[];
  readonly keywords: ReadonlySet<string>;
  readonly flags: boolean;
}

const DOUBLE = /"(?:\\.|[^"\\\n])*"?/y;
const SINGLE = /'(?:\\.|[^'\\\n])*'?/y;
const SINGLE_MULTILINE = /'[^']*'?/y;
const BACKTICK = /`(?:\\.|[^`\\])*`?/y;

const SPECS: Readonly<Record<Language, LanguageSpec>> = {
  curl: {
    comment: /#[^\n]*/y,
    strings: [DOUBLE, SINGLE_MULTILINE],
    keywords: new Set(['curl']),
    flags: true,
  },
  typescript: {
    comment: /\/\/[^\n]*/y,
    strings: [DOUBLE, SINGLE, BACKTICK],
    keywords: new Set(['const', 'let', 'await', 'import', 'from', 'new', 'async', 'return', 'true', 'false', 'null', 'type']),
    flags: false,
  },
  python: {
    comment: /#[^\n]*/y,
    strings: [DOUBLE, SINGLE],
    keywords: new Set(['import', 'from', 'as', 'def', 'return', 'with', 'True', 'False', 'None']),
    flags: false,
  },
  json: {
    comment: null,
    strings: [DOUBLE],
    keywords: new Set(['true', 'false', 'null']),
    flags: false,
  },
};

const SPACE = /\s+/y;
const NUMBER = /\d+(?:\.\d+)?/y;
const IDENT = /[A-Za-z_$][\w$]*/y;
const FLAG = /--?[A-Za-z][\w-]*/y;

function matchAt(pattern: RegExp, source: string, index: number): string | null {
  pattern.lastIndex = index;
  const found = pattern.exec(source);
  return found && found[0].length > 0 ? found[0] : null;
}

function nextNonSpace(source: string, from: number): string {
  let i = from;
  while (i < source.length && (source[i] === ' ' || source[i] === '\t')) i += 1;
  return source[i] ?? '';
}

function readToken(source: string, index: number, spec: LanguageSpec): Token {
  const space = matchAt(SPACE, source, index);
  if (space) return { kind: 'space', text: space };

  const comment = spec.comment ? matchAt(spec.comment, source, index) : null;
  if (comment) return { kind: 'comment', text: comment };

  for (const pattern of spec.strings) {
    const text = matchAt(pattern, source, index);
    if (text) {
      const isKey = nextNonSpace(source, index + text.length) === ':' && pattern === DOUBLE;
      return { kind: isKey ? 'key' : 'string', text };
    }
  }

  const previous = source[index - 1];
  if (spec.flags && (index === 0 || previous === ' ' || previous === '\n' || previous === '\t')) {
    const flag = matchAt(FLAG, source, index);
    if (flag) return { kind: 'flag', text: flag };
  }

  const ident = matchAt(IDENT, source, index);
  if (ident) {
    if (spec.keywords.has(ident)) return { kind: 'keyword', text: ident };
    return { kind: source[index + ident.length] === '(' ? 'fn' : 'ident', text: ident };
  }

  const number = matchAt(NUMBER, source, index);
  if (number) return { kind: 'number', text: number };

  // One code point at a time, so surrogate pairs stay whole.
  const point = String.fromCodePoint(source.codePointAt(index) ?? 0);
  return { kind: 'punct', text: point };
}

export function tokenize(source: string, language: Language): Token[] {
  const spec = SPECS[language];
  const tokens: Token[] = [];
  let index = 0;
  while (index < source.length) {
    const token = readToken(source, index, spec);
    tokens.push(token);
    index += token.text.length;
  }
  return tokens;
}
