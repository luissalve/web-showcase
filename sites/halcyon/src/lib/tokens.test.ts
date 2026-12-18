import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SAMPLES } from './samples.ts';
import { tokenize } from './tokens.ts';
import type { Language } from './tokens.ts';

const LANGUAGES: Language[] = ['curl', 'typescript', 'python', 'json'];

describe('tokenize', () => {
  for (const language of LANGUAGES) {
    it(`concatenates back to the original ${language} sample`, () => {
      const source = SAMPLES[language];
      const tokens = tokenize(source, language);
      assert.equal(tokens.map((token) => token.text).join(''), source);
      assert.ok(tokens.length > 10);
    });
  }

  it('recognises strings, numbers, comments and keywords', () => {
    const tokens = tokenize('const risk = 0.62; // hourly\nprint("x")', 'typescript');
    const kinds = new Map(tokens.map((token) => [token.text, token.kind]));
    assert.equal(kinds.get('const'), 'keyword');
    assert.equal(kinds.get('0.62'), 'number');
    assert.equal(kinds.get('// hourly'), 'comment');
    assert.equal(kinds.get('"x"'), 'string');
    assert.equal(kinds.get('='), 'punct');
  });

  it('uses # comments for shell and python', () => {
    for (const language of ['curl', 'python'] as const) {
      const tokens = tokenize('x # note\ny', language);
      assert.equal(tokens.find((token) => token.kind === 'comment')?.text, '# note');
    }
  });

  it('does not treat a # inside a string as a comment', () => {
    const tokens = tokenize('"a # b"', 'python');
    assert.equal(tokens.length, 1);
    assert.equal(tokens[0].kind, 'string');
  });

  it('marks flags in curl commands', () => {
    const tokens = tokenize('curl -H "A: b" --data x', 'curl');
    const flags = tokens.filter((token) => token.kind === 'flag').map((token) => token.text);
    assert.deepEqual(flags, ['-H', '--data']);
  });

  it('keeps unterminated strings and unknown characters instead of dropping them', () => {
    const source = '"open and §';
    assert.equal(tokenize(source, 'json').map((token) => token.text).join(''), source);
  });

  it('returns no tokens for empty input', () => {
    assert.deepEqual(tokenize('', 'python'), []);
  });
});
