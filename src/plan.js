import { chooseDuties } from './select.js';
import { validatePlan } from './validate.js';

function planDay(input) {
  const legs = Array.isArray(input.legs) ? input.legs : [];
  const proposals = input.proposals && typeof input.proposals === 'object' ? input.proposals : {};
  const updates = Array.isArray(input.updates) ? input.updates : [];

  const baseLegsById = buildLegsById(legs);
  const plans = [];

  const snapshots = [{ name: 'base', legsById: cloneLegsById(baseLegsById) }];
  let current = cloneLegsById(baseLegsById);

  for (const update of updates) {
    current = cloneLegsById(current);
    const leg = current.get(update.leg);
    if (!leg) {
      throw new Error(`update "${update.name}" references unknown leg "${update.leg}"`);
    }
    current.set(update.leg, {
      ...leg,
      depart: update.depart,
      arrive: update.arrive,
    });
    snapshots.push({ name: update.name, legsById: current });
  }

  for (const snapshot of snapshots) {
    const choice = chooseDuties(proposals, snapshot.legsById);
    const coveredSet = new Set(choice.covered);
    const uncovered = [...snapshot.legsById.keys()].filter((id) => !coveredSet.has(id));
    const plan = {
      snapshot: snapshot.name,
      selected: choice.selected,
      uncovered,
      status: uncovered.length === 0 ? 'COMPLETE' : 'PARTIAL',
    };

    const validation = validatePlan(plan, {
      expectedSnapshot: snapshot.name,
      proposals,
      legsById: snapshot.legsById,
    });
    if (!validation.ok) {
      throw new Error(
        `validator rejected plan for snapshot "${snapshot.name}": ${validation.errors.join('; ')}`,
      );
    }

    plans.push(plan);
  }

  return { plans };
}

function buildLegsById(legs) {
  const map = new Map();
  for (const leg of legs) {
    map.set(leg.id, { ...leg });
  }
  return map;
}

function cloneLegsById(legsById) {
  const map = new Map();
  for (const [id, leg] of legsById) {
    map.set(id, { ...leg });
  }
  return map;
}

export { planDay };
