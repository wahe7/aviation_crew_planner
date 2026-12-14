import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateDuty } from '../src/duty.js';

function legsMap(legs) {
  return new Map(legs.map((leg) => [leg.id, leg]));
}

describe('evaluateDuty boundaries', () => {
  it('allows a 15-minute connection and rejects 14', () => {
    const legs = legsMap([
      { id: 'A1', origin: 'A', destination: 'B', depart: 0, arrive: 20 },
      { id: 'A2', origin: 'B', destination: 'C', depart: 35, arrive: 50 },
    ]);
    assert.equal(evaluateDuty(['A1', 'A2'], legs).legal, true);

    const tight = legsMap([
      { id: 'A1', origin: 'A', destination: 'B', depart: 0, arrive: 20 },
      { id: 'A2', origin: 'B', destination: 'C', depart: 34, arrive: 50 },
    ]);
    assert.equal(evaluateDuty(['A1', 'A2'], tight).legal, false);
  });

  it('allows a 90-minute span and rejects 91, including single legs', () => {
    const multiOk = legsMap([
      { id: 'B1', origin: 'A', destination: 'B', depart: 0, arrive: 30 },
      { id: 'B2', origin: 'B', destination: 'C', depart: 45, arrive: 90 },
    ]);
    assert.equal(evaluateDuty(['B1', 'B2'], multiOk).legal, true);

    const multiBad = legsMap([
      { id: 'B1', origin: 'A', destination: 'B', depart: 0, arrive: 30 },
      { id: 'B2', origin: 'B', destination: 'C', depart: 45, arrive: 91 },
    ]);
    assert.equal(evaluateDuty(['B1', 'B2'], multiBad).legal, false);

    const singleOk = legsMap([
      { id: 'S1', origin: 'A', destination: 'B', depart: 10, arrive: 100 },
    ]);
    assert.equal(evaluateDuty(['S1'], singleOk).legal, true);

    const singleBad = legsMap([
      { id: 'S1', origin: 'A', destination: 'B', depart: 10, arrive: 101 },
    ]);
    assert.equal(evaluateDuty(['S1'], singleBad).legal, false);
  });

  it('rejects a station mismatch', () => {
    const legs = legsMap([
      { id: 'C1', origin: 'A', destination: 'B', depart: 0, arrive: 20 },
      { id: 'C2', origin: 'X', destination: 'Y', depart: 40, arrive: 60 },
    ]);
    assert.equal(evaluateDuty(['C1', 'C2'], legs).legal, false);
  });
});
