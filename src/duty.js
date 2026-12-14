const MIN_CONNECTION_MINUTES = 15;
const MAX_DUTY_SPAN_MINUTES = 90;

function evaluateDuty(legIds, legsById) {
  if (!Array.isArray(legIds) || legIds.length === 0 || legIds.length > 3) {
    return { legal: false, covered: [], wait: 0 };
  }

  const legs = [];
  for (const id of legIds) {
    const leg = legsById.get(id);
    if (!leg) {
      return { legal: false, covered: [], wait: 0 };
    }
    legs.push(leg);
  }

  let wait = 0;
  for (let i = 1; i < legs.length; i += 1) {
    const prev = legs[i - 1];
    const next = legs[i];
    if (prev.destination !== next.origin) {
      return { legal: false, covered: [], wait: 0 };
    }
    const gap = next.depart - prev.arrive;
    if (gap < MIN_CONNECTION_MINUTES) {
      return { legal: false, covered: [], wait: 0 };
    }
    wait += gap;
  }

  const first = legs[0];
  const last = legs[legs.length - 1];
  const span = last.arrive - first.depart;
  if (span > MAX_DUTY_SPAN_MINUTES) {
    return { legal: false, covered: [], wait: 0 };
  }

  return { legal: true, covered: [...legIds], wait };
}

export { evaluateDuty };
