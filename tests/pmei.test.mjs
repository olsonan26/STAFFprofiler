import test from 'node:test';
import assert from 'node:assert/strict';
import {calculatePMEI,PMEI_PLANES} from '../pmei.js';
import {composition} from '../personal-chart.js';
import {buildPersonChart} from '../assets/chart-engine.js';

const counts = result => PMEI_PLANES.map(plane => result[plane].count);
const percentages = result => PMEI_PLANES.map(plane => result[plane].percentage);
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} ≈ ${expected}`);

test('each of the 26 letters belongs to exactly one specified plane', () => {
  const groups = ['DMVENW', 'AJSHQZ', 'BKTCLUFOX', 'GPYIR'];
  groups.forEach((letters, index) => {
    for (const letter of letters) {
      const result = calculatePMEI(letter);
      assert.equal(result.totalLetters, 1);
      assert.deepEqual(counts(result), PMEI_PLANES.map((_, i) => Number(i === index)));
    }
  });
  assert.deepEqual(counts(calculatePMEI('ABCDEFGHIJKLMNOPQRSTUVWXYZ')), [6, 6, 9, 5]);
  assert.deepEqual(counts(calculatePMEI('MEN')), [3, 0, 0, 0], 'count letters, never sum digit values');
});

test('fixture A preserves unrounded 3/7/6/2 proportions in the rendered markup', () => {
  const result = calculatePMEI('MMM AAAAAAA BBBBBB PP');
  assert.deepEqual(counts(result), [3, 7, 6, 2]);
  assert.equal(result.totalLetters, 18);
  percentages(result).forEach((value, index) => close(value, [3, 7, 6, 2][index] / 18 * 100));
  close(percentages(result).reduce((a, b) => a + b, 0), 100);
  const html = composition(result);
  assert.deepEqual([...html.matchAll(/style="width:([^%]+)%"/g)].map(match => Number(match[1])), percentages(result));
  assert.match(html, /Physical: 3 letters · 16\.7%/);
});

test('fixture B gives zero Mental letters exactly zero width', () => {
  const result = calculatePMEI('MM BBBBBBBBBBBB PPPPPP');
  assert.deepEqual(counts(result), [2, 0, 12, 6]);
  assert.equal(result.totalLetters, 20);
  assert.deepEqual(percentages(result), [10, 0, 60, 30]);
  const html = composition(result);
  assert.match(html, /segment-1" style="width:0%"/);
  assert.match(html, /Mental: 0 letters · 0\.0%/);
});

test('full birth names retain both count and percentage invariants', () => {
  for (const name of ['Peter Vaughan', 'John Smith', 'Amelia Morgan', 'Alex Jordan Smith']) {
    const result = calculatePMEI(name);
    assert.equal(result.totalLetters, name.replace(/[^a-z]/gi, '').length);
    assert.equal(counts(result).reduce((a, b) => a + b, 0), result.totalLetters);
    close(percentages(result).reduce((a, b) => a + b, 0), 100);
  }
});

test('case, spaces, hyphens, apostrophes and other non-letter characters do not change composition', () => {
  const expected = calculatePMEI('John Smith');
  for (const name of ['JOHN SMITH', "jo-hn s'mith", ' J.o.h.n / S_mith 123!? ']) {
    assert.deepEqual(calculatePMEI(name), expected);
  }
});

test('missing names stay empty without fabricated minimum widths', () => {
  for (const name of ['', '123 -!?']) {
    const result = calculatePMEI(name);
    assert.equal(result.totalLetters, 0);
    assert.deepEqual(counts(result), [0, 0, 0, 0]);
    assert.deepEqual(percentages(result), [0, 0, 0, 0]);
    assert.match(composition(result), /Letter counts are unavailable/);
  }
});

test('personal chart uses the full birth name instead of the called name', () => {
  const person = {FullName: 'Peter Vaughan', CalledName: 'Pete', txtBirthdate: '01-01-1970'};
  const chart = buildPersonChart(person, 2024);
  assert.deepEqual(chart.pmei, calculatePMEI(person.FullName));
  assert.deepEqual(chart.weights, [4, 3, 2, 3]);
});
