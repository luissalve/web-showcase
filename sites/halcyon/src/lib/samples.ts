import { formatRisk } from './format.ts';
import type { Language } from './tokens.ts';

export const LANGUAGE_LABELS: Readonly<Record<Exclude<Language, 'json'>, string>> = {
  curl: 'cURL',
  typescript: 'TypeScript',
  python: 'Python',
};

export const API_HOST = 'https://api.halcyon.example/v2';
export const SAMPLE_SITE = 'north-depot';

export function buildRequest(language: Exclude<Language, 'json'>, siteSlug: string): string {
  switch (language) {
    case 'curl':
      return [
        `curl "${API_HOST}/sites/${siteSlug}/risk?horizon=6h" \\`,
        '  -H "Authorization: Bearer $HALCYON_KEY" \\',
        '  -H "Accept: application/json"',
        '',
        '# Concept site: nothing is sent, the reply below is generated in your browser.',
      ].join('\n');
    case 'typescript':
      return [
        `const BASE = '${API_HOST}';`,
        '',
        `const reply = await fetch(\`\${BASE}/sites/${siteSlug}/risk?horizon=6h\`, {`,
        '  headers: { Authorization: `Bearer ${process.env.HALCYON_KEY}` },',
        '});',
        '',
        'const { score, status, next } = await reply.json();',
        'console.info(status, score.toFixed(2)); // e.g. WATCH 0.62',
      ].join('\n');
    case 'python':
      return [
        'import os',
        'import requests',
        '',
        `BASE = "${API_HOST}"`,
        '',
        'reply = requests.get(',
        `    f"{BASE}/sites/${siteSlug}/risk",`,
        '    params={"horizon": "6h"},',
        '    headers={"Authorization": f"Bearer {os.environ[\'HALCYON_KEY\']}"},',
        '    timeout=5,',
        ')',
        'print(reply.json()["status"])  # LOW, WATCH or ACT',
      ].join('\n');
  }
}

export interface ResponseValues {
  readonly site: string;
  readonly score: number;
  readonly status: string;
  readonly next: readonly number[];
  readonly peak: number;
  readonly issued: string;
}

export function buildResponse(values: ResponseValues): string {
  const next = values.next.map((value) => formatRisk(value)).join(', ');
  return [
    '{',
    `  "site": "${values.site}",`,
    `  "score": ${formatRisk(values.score)},`,
    `  "status": "${values.status}",`,
    `  "next_6h": [${next}],`,
    `  "peak_48h": ${formatRisk(values.peak)},`,
    `  "issued_at": "${values.issued}"`,
    '}',
  ].join('\n');
}

export const SAMPLES: Readonly<Record<Language, string>> = {
  curl: buildRequest('curl', SAMPLE_SITE),
  typescript: buildRequest('typescript', SAMPLE_SITE),
  python: buildRequest('python', SAMPLE_SITE),
  json: buildResponse({
    site: SAMPLE_SITE,
    score: 0.62,
    status: 'WATCH',
    next: [0.62, 0.66, 0.71, 0.74, 0.7, 0.64],
    peak: 0.81,
    issued: '2026-12-17T09:00:00Z',
  }),
};
