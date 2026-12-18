import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fieldAt } from './field.ts';
import { PLAYS, BAR_MINUTES, TIMELINE_BARS, buildTimeline } from './plays.ts';

describe('plays', () => {
  it('starts each play at its own place and moment', () => {
    for (const play of PLAYS) {
      assert.equal(buildTimeline(play).bars[0], fieldAt(play.fx, play.fy, play.t0), play.verb);
    }
  });

  it('tells the three stories the page prints', () => {
    // Bar of the alert, bar of the arrival, minutes of notice, then the clock times in minutes since midnight:
    // Reroute starts 14:24, alerts 18:54, weather 22:54. The other two start 18:00 and alert 22:30.
    const stories = PLAYS.map((play) => {
      const line = buildTimeline(play);
      return [play.verb, line.alertIndex, line.arriveIndex, line.leadMinutes, line.startAt, line.alertAt, line.arriveAt];
    });
    assert.deepEqual(stories, [
      ['Reroute', 9, 17, 240, 864, 1134, 1374],
      ['Restock', 9, 14, 150, 1080, 1350, 60],
      ['Close early', 9, 13, 120, 1080, 1350, 30],
    ]);
  });

  it('spaces the clock half an hour per bar, across midnight too', () => {
    for (const play of PLAYS) {
      const line = buildTimeline(play);
      const minutes = (bars: number) => (line.startAt + bars * 30) % (24 * 60);
      assert.equal(line.alertAt, minutes(line.alertIndex), `${play.verb}: alert`);
      assert.equal(line.arriveAt, minutes(line.arriveIndex), `${play.verb}: arrival`);
    }
  });

  it('places the alert at the first bar that reaches the alert level and the weather at the first that reaches its level', () => {
    for (const play of PLAYS) {
      const line = buildTimeline(play);
      assert.ok(line.arriveIndex > line.alertIndex, `${play.verb}: arrival after alert`);
      assert.ok(line.bars[line.alertIndex] >= play.alertLevel);
      assert.ok(line.bars[line.arriveIndex] >= play.arriveLevel);
      for (let k = 0; k < line.alertIndex; k += 1) assert.ok(line.bars[k] < play.alertLevel);
      for (let k = 0; k < line.arriveIndex; k += 1) assert.ok(line.bars[k] < play.arriveLevel);
    }
  });

  it('measures lead time as the bars between alert and arrival', () => {
    for (const play of PLAYS) {
      const line = buildTimeline(play);
      assert.equal(line.leadMinutes, (line.arriveIndex - line.alertIndex) * BAR_MINUTES);
      assert.ok(line.leadMinutes >= 90 && line.leadMinutes <= 360, `${play.verb}: ${line.leadMinutes}`);
    }
  });

  it('refuses a play whose levels the field never reaches in the window', () => {
    const calm = { ...PLAYS[0], alertLevel: 1.5, arriveLevel: 2 };
    assert.throws(() => buildTimeline(calm), RangeError);
    const neverArrives = { ...PLAYS[0], arriveLevel: 2 };
    assert.throws(() => buildTimeline(neverArrives), RangeError);
  });

  it('draws as many bars as it says', () => {
    assert.equal(buildTimeline(PLAYS[0]).bars.length, TIMELINE_BARS);
  });

  it('is deterministic', () => {
    assert.deepEqual(buildTimeline(PLAYS[0]), buildTimeline(PLAYS[0]));
  });
});
