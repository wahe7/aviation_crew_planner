import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { planDay } from '../src/plan.js';

/**
 * Small hand-built example for DECISIONS.md question (b).
 * Before the update, PA covers both legs with one crew (span exactly 90).
 * After L2 arrives one minute later, PA exceeds the 90-minute span, so the
 * planner switches to PB + PC.
 */
describe('decisions example: one time change flips the best plan', () => {
  const input = {
    legs: [
      { id: 'L1', origin: 'A', destination: 'B', depart: 0, arrive: 40 },
      { id: 'L2', origin: 'B', destination: 'C', depart: 55, arrive: 90 },
    ],
    proposals: {
      PA: ['L1', 'L2'],
      PB: ['L1'],
      PC: ['L2'],
    },
    updates: [{ name: 'delay-L2', leg: 'L2', depart: 55, arrive: 91 }],
  };

  it('selects PA before the delay and PB+PC after', () => {
    const { plans } = planDay(input);

    assert.equal(plans[0].snapshot, 'base');
    assert.deepEqual(plans[0].selected, ['PA']);
    assert.deepEqual(plans[0].uncovered, []);
    assert.equal(plans[0].status, 'COMPLETE');

    assert.equal(plans[1].snapshot, 'delay-L2');
    assert.deepEqual(plans[1].selected, ['PB', 'PC']);
    assert.deepEqual(plans[1].uncovered, []);
    assert.equal(plans[1].status, 'COMPLETE');
  });
});
