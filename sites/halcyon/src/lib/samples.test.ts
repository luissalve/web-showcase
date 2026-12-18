import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { API_HOST, LANGUAGE_LABELS, SAMPLES, SAMPLE_SITE, buildRequest, buildResponse } from './samples.ts';

const REQUEST_LANGUAGES = ['curl', 'typescript', 'python'] as const;

describe('samples', () => {
  it('points every request at the reserved example domain', () => {
    assert.match(API_HOST, /^https:\/\/[a-z.]+\.example\//);
  });

  it('addresses the asked site in every language', () => {
    for (const language of REQUEST_LANGUAGES) {
      const code = buildRequest(language, 'cold-store');
      assert.ok(code.includes('/sites/cold-store/risk'), language);
      assert.ok(code.includes(API_HOST), language);
      assert.ok(code.includes('HALCYON_KEY'), `${language} reads the key from the environment`);
    }
  });

  it('labels each request language', () => {
    assert.deepEqual(Object.keys(LANGUAGE_LABELS).sort(), [...REQUEST_LANGUAGES].sort());
  });

  it('builds a reply that parses as JSON, with scores truncated to two decimals', () => {
    const reply: unknown = JSON.parse(
      buildResponse({
        site: 'north-depot',
        score: 0.699,
        status: 'WATCH',
        next: [0.7, 0.719, 0.5],
        peak: 0.999,
        issued: '2026-01-01T00:00:00Z',
      }),
    );
    assert.deepEqual(reply, {
      site: 'north-depot',
      score: 0.69,
      status: 'WATCH',
      next_6h: [0.7, 0.71, 0.5],
      peak_48h: 0.99,
      issued_at: '2026-01-01T00:00:00Z',
    });
  });

  it('ships a sample for every tab, and the reply sample is valid JSON', () => {
    for (const language of REQUEST_LANGUAGES) {
      assert.ok(SAMPLES[language].includes(SAMPLE_SITE), language);
    }
    const reply = JSON.parse(SAMPLES.json) as { site: string; next_6h: number[] };
    assert.equal(reply.site, SAMPLE_SITE);
    assert.equal(reply.next_6h.length, 6);
  });
});
