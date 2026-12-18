import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fieldAt } from './field.ts';
import { HERO_SITES, WATCHED_SITE, formatGeo, siteLabel, siteRisk, toGeo } from './sites.ts';

function close(actual: number, expected: number): void {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);
}

describe('sites', () => {
  it('gives every site its own id and a place inside the world', () => {
    assert.equal(new Set(HERO_SITES.map((site) => site.id)).size, HERO_SITES.length);
    for (const site of HERO_SITES) {
      assert.ok(site.fx > 0 && site.fx < 1, `${site.id} across`);
      assert.ok(site.fy > 0 && site.fy < 1, `${site.id} down`);
    }
  });

  it('watches one of the listed sites', () => {
    assert.ok(HERO_SITES.includes(WATCHED_SITE));
    assert.equal(WATCHED_SITE.id, '04');
  });

  it('reads a site risk straight from the field', () => {
    for (const site of HERO_SITES) {
      assert.equal(siteRisk(site, 3.3), fieldAt(site.fx, site.fy, 3.3));
    }
  });

  it('labels a site with its number and name', () => {
    assert.equal(siteLabel(HERO_SITES[0]), 'Site 01 · Harbour DC');
  });

  it('maps the world onto invented coordinates, north-west at the origin', () => {
    assert.deepEqual(toGeo(0, 0), { lat: 51.9, lon: -9.8 });
    const southEast = toGeo(1, 1);
    close(southEast.lat, 45.5);
    close(southEast.lon, 4.6);
  });

  it('writes hemispheres from the sign and three decimals', () => {
    assert.equal(formatGeo({ lat: 48.892, lon: 1.576 }), '48.892° N, 1.576° E');
    assert.equal(formatGeo({ lat: -3.5, lon: -9.8 }), '3.500° S, 9.800° W');
    assert.equal(formatGeo({ lat: 0, lon: 0 }), '0.000° N, 0.000° E');
  });
});
