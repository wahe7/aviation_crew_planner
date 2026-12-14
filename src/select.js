import { evaluateDuty } from './duty.js';

function chooseDuties(proposals, legsById) {
  const dutyIds = Object.keys(proposals);
  const evaluated = [];

  for (const dutyId of dutyIds) {
    const result = evaluateDuty(proposals[dutyId], legsById);
    if (result.legal) {
      evaluated.push({
        id: dutyId,
        covered: result.covered,
        wait: result.wait,
        coveredSet: new Set(result.covered),
      });
    }
  }

  let best = null;

  const consider = (selectedIds, coveredSet, wait) => {
    const selected = [...selectedIds].sort();
    const covered = [...coveredSet];
    const candidate = {
      selected,
      covered,
      wait,
      crews: selected.length,
    };

    if (!best || isBetter(candidate, best)) {
      best = candidate;
    }
  };

  consider([], new Set(), 0);

  for (const duty of evaluated) {
    consider([duty.id], duty.coveredSet, duty.wait);
  }

  for (let i = 0; i < evaluated.length; i += 1) {
    for (let j = i + 1; j < evaluated.length; j += 1) {
      const a = evaluated[i];
      const b = evaluated[j];
      if (setsOverlap(a.coveredSet, b.coveredSet)) {
        continue;
      }
      const covered = new Set([...a.coveredSet, ...b.coveredSet]);
      consider([a.id, b.id], covered, a.wait + b.wait);
    }
  }

  return {
    selected: best.selected,
    covered: best.covered,
    wait: best.wait,
  };
}

function setsOverlap(a, b) {
  for (const value of a) {
    if (b.has(value)) {
      return true;
    }
  }
  return false;
}

function isBetter(candidate, incumbent) {
  if (candidate.covered.length !== incumbent.covered.length) {
    return candidate.covered.length > incumbent.covered.length;
  }
  if (candidate.crews !== incumbent.crews) {
    return candidate.crews < incumbent.crews;
  }
  if (candidate.wait !== incumbent.wait) {
    return candidate.wait < incumbent.wait;
  }
  return compareIdLists(candidate.selected, incumbent.selected) < 0;
}

function compareIdLists(a, b) {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    if (a[i] < b[i]) return -1;
    if (a[i] > b[i]) return 1;
  }
  return a.length - b.length;
}

export { chooseDuties };
