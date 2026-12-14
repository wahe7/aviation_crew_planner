import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { chooseDuties } from '../src/select.js';

function legsMap(legs) {
  return new Map(legs.map((leg) => [leg.id, leg]));
}

describe('chooseDuties ranking', () => {
  it('prefers two shorter duties when a longest-first pick loses coverage', () => {
    const legs = legsMap([
      { id: 'L1', origin: 'A', destination: 'B', depart: 0, arrive: 20 },
      { id: 'L2', origin: 'B', destination: 'C', depart: 35, arrive: 55 },
      { id: 'L3', origin: 'C', destination: 'D', depart: 70, arrive: 90 },
      { id: 'L4', origin: 'D', destination: 'E', depart: 105, arrive: 125 },
    ]);
    // LONG overlaps both LEFT and RIGHT, so taking it blocks the 4-leg pair.
    const proposals = {
      LONG: ['L1', 'L2', 'L3'],
      LEFT: ['L1', 'L2'],
      RIGHT: ['L3', 'L4'],
    };

    const result = chooseDuties(proposals, legs);
    assert.deepEqual(result.selected, ['LEFT', 'RIGHT']);
    assert.equal(result.covered.length, 4);
  });

  it('prefers fewer crews when coverage is equal', () => {
    const legs = legsMap([
      { id: 'L1', origin: 'A', destination: 'B', depart: 0, arrive: 20 },
      { id: 'L2', origin: 'B', destination: 'C', depart: 35, arrive: 55 },
    ]);
    const proposals = {
      BOTH: ['L1', 'L2'],
      ONLY1: ['L1'],
      ONLY2: ['L2'],
    };

    const result = chooseDuties(proposals, legs);
    assert.deepEqual(result.selected, ['BOTH']);
  });

  it('prefers less waiting time when coverage and crew count tie', () => {
    const legs = legsMap([
      { id: 'L1', origin: 'A', destination: 'B', depart: 0, arrive: 20 },
      { id: 'L2', origin: 'B', destination: 'C', depart: 35, arrive: 55 },
      { id: 'L3', origin: 'B', destination: 'C', depart: 50, arrive: 70 },
    ]);
    // Both duties cover two legs with one crew and share L1, so only one can be chosen.
    const proposals = {
      SHORT_WAIT: ['L1', 'L2'],
      LONG_WAIT: ['L1', 'L3'],
    };

    const result = chooseDuties(proposals, legs);
    assert.deepEqual(result.selected, ['SHORT_WAIT']);
  });
});
