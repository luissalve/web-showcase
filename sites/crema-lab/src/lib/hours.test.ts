import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { WEEK, formatTime, openStatus } from './hours.ts';

// Local-time constructors keep these tests independent of the machine's time zone.
// 2026-12-14 is a Monday.
const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, 13 + day, hour, minute);
const SUN = 0;
const MON = 1;
const TUE = 2;
const SAT = 6;

describe('opening hours', () => {
  it('lists seven days starting on Monday', () => {
    assert.equal(WEEK.length, 7);
    assert.equal(WEEK[0].name, 'Monday');
    assert.equal(WEEK[6].name, 'Sunday');
  });

  it('is open mid-morning on a Tuesday', () => {
    const status = openStatus(at(TUE, 9, 30));
    assert.equal(status.open, true);
    assert.equal(status.label, 'Open now, until 18:00');
  });

  it('opens on the opening minute', () => {
    assert.equal(openStatus(at(TUE, 7, 0)).open, true);
    const before = openStatus(at(TUE, 6, 59));
    assert.equal(before.open, false);
    assert.equal(before.label, 'Closed, opens today at 07:00');
  });

  it('closes on the closing minute', () => {
    assert.equal(openStatus(at(TUE, 17, 59)).open, true);
    const closed = openStatus(at(TUE, 18, 0));
    assert.equal(closed.open, false);
    assert.equal(closed.label, 'Closed, opens Wednesday at 07:00');
  });

  it('wraps over the closed Monday', () => {
    const status = openStatus(at(SUN, 15, 0));
    assert.equal(status.open, false);
    assert.equal(status.label, 'Closed, opens Tuesday at 07:00');
    const monday = openStatus(at(MON, 10, 0));
    assert.equal(monday.label, 'Closed, opens Tuesday at 07:00');
  });

  it('uses the shorter weekend hours', () => {
    assert.equal(openStatus(at(SAT, 16, 30)).label, 'Open now, until 17:00');
    assert.equal(openStatus(at(SUN, 13, 59)).label, 'Open now, until 14:00');
  });

  it('wraps from Saturday evening to Sunday morning', () => {
    assert.equal(openStatus(at(SAT, 19, 0)).label, 'Closed, opens Sunday at 08:00');
  });

  it('reports the index of today in the week', () => {
    assert.equal(openStatus(at(TUE, 9)).todayIndex, 1);
    assert.equal(openStatus(at(SUN, 9)).todayIndex, 6);
  });

  it('formats times', () => {
    assert.equal(formatTime(7 * 60), '07:00');
    assert.equal(formatTime(17 * 60 + 5), '17:05');
  });
});
