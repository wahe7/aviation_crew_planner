# Decisions

## a. How does your code choose between competing duties?

- I used exhaustive search to evaluate possible combinations of duties.
- Before considering a duty, I check whether it satisfies the connection and duration rules.
- I consider combinations of at most two duties.
- I compare them based on flight coverage, number of crews and total waiting time, in that order.
- I chose this approach because there are only 12 proposed duties, so checking every possible combination is practical.
- Unlike a greedy approach, it does not commit to the longest duty before considering other combinations.



## b. Create a small example of your own

Flight	Route	Departure	Arrival
L1	A → B	0	20
L2	B → C	35	55
L3	C → D	70	85
L4	D → E	100	115

Proposed duties:
- P1: L1 → L2 → L3 → L4
- P2: L1 → L2
- P3: L3 → L4
Initially, P1 is invalid because its duration is 115 minutes. So the best plan is P2 + P3, covering all four flights.

For your own example, change the timings so a previously valid duty becomes invalid and demonstrate how the selected plan changes. Make sure you calculate and verify the before-and-after combinations yourself.

## c. Describe one design choice you considered and an alternative you set aside

Design choice: Exhaustive Search vs Greedy Algorithm
- Chosen approach: Exhaustive search.
- Alternative considered: Greedy algorithm that selects the longest valid duty first.
- Reason for choosing: The input contains at most 12 proposed duties and only two crews. This means there are just 79 possible combinations, making exhaustive search efficient and practical.
- Advantage: It evaluates all possible combinations and finds the best result according to all three priorities: maximum flight coverage, minimum crews and minimum waiting time.
- Alternative rejected: Greedy selection can choose a longer duty that overlaps with other duties, preventing a better overall combination.
