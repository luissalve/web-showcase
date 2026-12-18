import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  FIRST_CRACK_END,
  FIRST_CRACK_START,
  ROAST_DURATION,
  TURNING_POINT,
  beanColour,
  formatClock,
  phaseAt,
  rateOfRise,
  temperatureAt,
} from './roast.ts';

describe('roast curve', () => {
  it('runs 10:30', () => {
    assert.equal(ROAST_DURATION, 630);
    assert.equal(formatClock(ROAST_DURATION), '10:30');
    assert.equal(formatClock(0), '0:00');
    assert.equal(formatClock(65.6), '1:05');
  });

  it('charges hot, dips to a turning point, then climbs', () => {
    assert.ok(temperatureAt(0) > 190);
    const low = temperatureAt(TURNING_POINT);
    assert.ok(low > 80 && low < 100, `turning point at ${low}`);
    assert.ok(temperatureAt(5) > low);
    assert.ok(temperatureAt(ROAST_DURATION) > 200);
  });

  it('never falls after the turning point', () => {
    let prev = temperatureAt(TURNING_POINT);
    for (let t = TURNING_POINT + 1; t <= ROAST_DURATION; t += 1) {
      const next = temperatureAt(t);
      assert.ok(next >= prev - 1e-9, `fell at ${t}s: ${prev} -> ${next}`);
      prev = next;
    }
  });

  it('falls before the turning point', () => {
    let prev = temperatureAt(0);
    for (let t = 1; t <= TURNING_POINT; t += 1) {
      const next = temperatureAt(t);
      assert.ok(next <= prev + 1e-9);
      prev = next;
    }
  });

  it('clamps outside the roast', () => {
    assert.equal(temperatureAt(-30), temperatureAt(0));
    assert.equal(temperatureAt(9999), temperatureAt(ROAST_DURATION));
  });

  it('is below 0 rate at charge and positive and slowing later', () => {
    assert.ok(rateOfRise(10) < 0);
    const early = rateOfRise(150);
    const late = rateOfRise(580);
    assert.ok(early > 8 && early < 40, `early ${early}`);
    assert.ok(late > 0 && late < early, `late ${late}`);
  });

  it('reaches first crack near 196 degrees', () => {
    const t = temperatureAt(FIRST_CRACK_START);
    assert.ok(t > 190 && t < 200, `first crack at ${t}`);
  });
});

describe('phases', () => {
  it('names the four phases in order', () => {
    assert.equal(phaseAt(0).id, 'drying');
    assert.equal(phaseAt(200).id, 'drying');
    assert.equal(phaseAt(300).id, 'maillard');
    assert.equal(phaseAt(FIRST_CRACK_START).id, 'first-crack');
    assert.equal(phaseAt(FIRST_CRACK_END - 1).id, 'first-crack');
    assert.equal(phaseAt(FIRST_CRACK_END).id, 'development');
    assert.equal(phaseAt(ROAST_DURATION).id, 'development');
  });

  it('keeps the phase notes to one line', () => {
    for (const t of [0, 300, 480, 600]) {
      const note = phaseAt(t).note;
      assert.ok(note.length > 20 && note.length < 140);
      assert.ok(!note.includes('\n'));
    }
  });
});

describe('bean colour', () => {
  const luminance = (hex: string) => {
    const n = Number.parseInt(hex.slice(1), 16);
    return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114;
  };

  it('starts green and ends brown', () => {
    const start = beanColour(0);
    const end = beanColour(ROAST_DURATION);
    const n = Number.parseInt(start.slice(1), 16);
    assert.ok(((n >> 8) & 255) > ((n >> 16) & 255), 'green channel leads at the start');
    assert.ok(luminance(end) < 70);
  });

  it('only darkens after the drying phase', () => {
    let prev = luminance(beanColour(240));
    for (let t = 250; t <= ROAST_DURATION; t += 10) {
      const next = luminance(beanColour(t));
      assert.ok(next <= prev + 0.5, `brightened at ${t}s`);
      prev = next;
    }
  });

  it('returns valid hex everywhere', () => {
    for (let t = -10; t <= 700; t += 17) assert.match(beanColour(t), /^#[0-9a-f]{6}$/);
  });
});
