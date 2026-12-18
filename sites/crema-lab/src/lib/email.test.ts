import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { checkEmail } from './email.ts';

describe('checkEmail', () => {
  it('accepts ordinary addresses and trims them', () => {
    assert.deepEqual(checkEmail('  ana@example.com '), { ok: true, address: 'ana@example.com' });
    assert.equal(checkEmail('first.last+beans@mail.example.co.uk').ok, true);
  });

  it('asks for something when the field is empty', () => {
    const result = checkEmail('   ');
    assert.equal(result.ok, false);
    assert.match(result.ok ? '' : result.message, /enter/i);
  });

  it('rejects addresses without a proper domain', () => {
    for (const bad of ['ana', 'ana@', '@example.com', 'ana@example', 'ana@example.', 'ana@.com', 'ana@exa mple.com']) {
      assert.equal(checkEmail(bad).ok, false, bad);
    }
  });

  it('rejects doubled at signs and spaces in the name', () => {
    assert.equal(checkEmail('ana@@example.com').ok, false);
    assert.equal(checkEmail('a na@example.com').ok, false);
  });

  it('rejects absurdly long input', () => {
    assert.equal(checkEmail(`${'a'.repeat(250)}@example.com`).ok, false);
  });

  it('limits the part before the at sign to 64 characters, whatever the total length', () => {
    assert.equal(checkEmail(`${'a'.repeat(64)}@b.co`).ok, true);
    assert.equal(checkEmail(`${'a'.repeat(65)}@b.co`).ok, false);
  });

  it('limits the whole address to 254 characters', () => {
    const domain = `${'d'.repeat(63)}.${'d'.repeat(63)}.${'d'.repeat(63)}`;
    const fits = `${'a'.repeat(254 - domain.length - 4)}@${domain}.co`;
    assert.equal(fits.length, 254);
    assert.equal(checkEmail(fits).ok, true);
    assert.equal(checkEmail(`a${fits}`).ok, false);
  });
});
