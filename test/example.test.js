import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { planDay } from '../src/plan.js';
import { validatePlan } from '../src/validate.js';

const root = dirname(fileURLToPath(import.meta.url));

function legsByIdFrom(legs) {
  return new Map(legs.map((leg) => [leg.id, { ...leg }]));
}

function applyUpdate(legs, update) {
  return legs.map((leg) =>
    leg.id === update.leg ? { ...leg, depart: update.depart, arrive: update.arrive } : { ...leg },
  );
}

describe('worked example from Example input.json', () => {
  it('matches the assignment example and validates alternatives', async () => {
    const raw = await readFile(join(root, 'fixtures/example-input.json'), 'utf8');
    const input = JSON.parse(raw);
    const result = planDay(input);

    assert.equal(result.plans.length, 2);

    const base = result.plans[0];
    assert.equal(base.snapshot, 'base');
    assert.deepEqual([...base.selected].sort(), ['P1', 'P4']);
    assert.deepEqual(base.uncovered, []);
    assert.equal(base.status, 'COMPLETE');

    const delayed = result.plans[1];
    assert.equal(delayed.snapshot, 'delay-L3');
    assert.deepEqual([...delayed.selected].sort(), ['P2', 'P4']);
    assert.deepEqual([...delayed.uncovered].sort(), ['L3']);
    assert.equal(delayed.status, 'PARTIAL');

    const delayedLegs = legsByIdFrom(applyUpdate(input.legs, input.updates[0]));
    const altOk = validatePlan(
      {
        snapshot: 'delay-L3',
        selected: ['P3', 'P4'],
        uncovered: ['L1'],
        status: 'PARTIAL',
      },
      {
        expectedSnapshot: 'delay-L3',
        proposals: input.proposals,
        legsById: delayedLegs,
      },
    );
    assert.equal(altOk.ok, true);

    const stillP1 = validatePlan(
      {
        snapshot: 'delay-L3',
        selected: ['P1', 'P4'],
        uncovered: [],
        status: 'COMPLETE',
      },
      {
        expectedSnapshot: 'delay-L3',
        proposals: input.proposals,
        legsById: delayedLegs,
      },
    );
    assert.equal(stillP1.ok, false);
  });

  it('returns COMPLETE for an empty timetable', () => {
    const result = planDay({ legs: [], proposals: {}, updates: [] });
    assert.deepEqual(result.plans, [
      { snapshot: 'base', selected: [], uncovered: [], status: 'COMPLETE' },
    ]);
  });
});
