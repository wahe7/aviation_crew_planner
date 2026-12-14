import { evaluateDuty } from './duty.js';

function validatePlan(plan, { expectedSnapshot, proposals, legsById }) {
  const errors = [];

  if (!plan || typeof plan !== 'object') {
    return { ok: false, errors: ['plan must be an object'] };
  }

  if (plan.snapshot !== expectedSnapshot) {
    errors.push(`snapshot expected "${expectedSnapshot}", got "${plan.snapshot}"`);
  }

  if (!Array.isArray(plan.selected)) {
    errors.push('selected must be an array');
    return { ok: false, errors };
  }

  if (!Array.isArray(plan.uncovered)) {
    errors.push('uncovered must be an array');
    return { ok: false, errors };
  }

  if (plan.selected.length > 2) {
    errors.push(`crew limit exceeded: selected ${plan.selected.length} duties`);
  }

  const seenDutyIds = new Set();
  for (const dutyId of plan.selected) {
    if (seenDutyIds.has(dutyId)) {
      errors.push(`duplicate duty id "${dutyId}"`);
    }
    seenDutyIds.add(dutyId);

    if (!(dutyId in proposals)) {
      errors.push(`unknown duty id "${dutyId}"`);
      continue;
    }

    const evaluation = evaluateDuty(proposals[dutyId], legsById);
    if (!evaluation.legal) {
      errors.push(`duty "${dutyId}" is illegal on this timetable`);
    }
  }

  const coveredSet = new Set();
  for (const dutyId of plan.selected) {
    if (!(dutyId in proposals)) {
      continue;
    }
    for (const legId of proposals[dutyId]) {
      if (coveredSet.has(legId)) {
        errors.push(`leg "${legId}" appears in more than one selected duty`);
      }
      coveredSet.add(legId);
    }
  }

  const allLegIds = [...legsById.keys()];
  const expectedUncovered = allLegIds.filter((id) => !coveredSet.has(id));
  const uncoveredSet = new Set(plan.uncovered);

  if (plan.uncovered.length !== uncoveredSet.size) {
    errors.push('uncovered contains duplicate leg ids');
  }

  for (const legId of plan.uncovered) {
    if (!legsById.has(legId)) {
      errors.push(`uncovered lists unknown leg "${legId}"`);
    }
    if (coveredSet.has(legId)) {
      errors.push(`uncovered lists covered leg "${legId}"`);
    }
  }

  for (const legId of expectedUncovered) {
    if (!uncoveredSet.has(legId)) {
      errors.push(`uncovered is missing leg "${legId}"`);
    }
  }

  const expectedStatus = expectedUncovered.length === 0 ? 'COMPLETE' : 'PARTIAL';
  if (plan.status !== expectedStatus) {
    errors.push(`status expected "${expectedStatus}", got "${plan.status}"`);
  }

  return { ok: errors.length === 0, errors };
}

export { validatePlan };
