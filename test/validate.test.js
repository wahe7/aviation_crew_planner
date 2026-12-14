import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validatePlan } from '../src/validate.js';

const baseLegs = [
  { id: 'L1', origin: 'A', destination: 'B', depart: 0, arrive: 20 },
  { id: 'L2', origin: 'B', destination: 'C', depart: 35, arrive: 55 },
  { id: 'L3', origin: 'C', destination: 'D', depart: 70, arrive: 90 },
  { id: 'L4', origin: 'X', destination: 'Y', depart: 8, arrive: 30 },
  { id: 'L5', origin: 'Y', destination: 'Z', depart: 45, arrive: 65 },
];

const proposals = {
  P1: ['L1', 'L2', 'L3'],
  P2: ['L1', 'L2'],
  P3: ['L2', 'L3'],
  P4: ['L4', 'L5'],
};

function legsById(legs) {
  return new Map(legs.map((leg) => [leg.id, { ...leg }]));
}

describe('validatePlan after updates', () => {
  it('accepts P1 on base times and rejects it after L3 arrives at 95', () => {
    const basePlan = {
      snapshot: 'base',
      selected: ['P1', 'P4'],
      uncovered: [],
      status: 'COMPLETE',
    };
    const baseCheck = validatePlan(basePlan, {
      expectedSnapshot: 'base',
      proposals,
      legsById: legsById(baseLegs),
    });
    assert.equal(baseCheck.ok, true);

    const delayedLegs = baseLegs.map((leg) =>
      leg.id === 'L3' ? { ...leg, arrive: 95 } : { ...leg },
    );
    const delayedPlan = {
      snapshot: 'delay-L3',
      selected: ['P1', 'P4'],
      uncovered: [],
      status: 'COMPLETE',
    };
    const delayedCheck = validatePlan(delayedPlan, {
      expectedSnapshot: 'delay-L3',
      proposals,
      legsById: legsById(delayedLegs),
    });
    assert.equal(delayedCheck.ok, false);
    assert.ok(delayedCheck.errors.some((error) => error.includes('P1')));
  });
});
