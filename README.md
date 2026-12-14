# Polaris Aviation crew duty planner

Node.js planner that chooses at most two legal duties for two crews from a supplied proposal list, then replans after each timetable update.

## Requirements

- Node.js 18+

## Run the planner

```bash
node src/cli.js "Example input.json"
```

Or:

```bash
npm run plan -- "Example input.json"
```

## Run tests

```bash
npm test
```

## Behaviour

- A duty is legal when consecutive legs meet at the same station with at least 15 minutes between arrival and the next departure, and the span from first departure to final arrival is at most 90 minutes.
- Selection maximises covered legs, then minimises crews, then minimises total waiting time inside selected duties. Remaining ties use lexicographic duty IDs for stable output.
- Updates accumulate. Each snapshot (base, then each update name) gets its own plan.
- Every returned plan is checked by a separately callable validator (`src/validate.js`) before it is emitted.
