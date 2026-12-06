// The Domino Chain Reaction
//
// Problem: each round, the adjacent standing pair with the smallest combined
// strength falls, left first, the leftmost pair on a tie. A falling domino
// takes 1 strength from each standing neighbour, and a neighbour that drops
// to 0 or below is marked to fall too. Dominoes fall in the order they were
// marked, and the chain reaction finishes before the next round. Return the
// IDs that fall in each round.
//
// Four questions, four pieces:
//   lowest-sum adjacent pair each round   -> min-heap of { sum, left, right }
//   neighbours, and removal with no shift -> doubly linked list of dominoes
//   order of falling                      -> queue
//   never marked twice                    -> a marked flag on each domino
// Heap entries are never removed when they go out of date. A fall pushes
// fresh entries for the pairs it changes, and an entry is checked when it
// reaches the top, which is lazy deletion.

const { Heap } = require('../../heap/examples/heap');

class Domino {
    constructor(id, strength) {
        this.id = id;
        this.strength = strength;
        this.prev = null;      // standing domino on the left
        this.next = null;      // standing domino on the right
        this.standing = true;
        this.marked = false;
    }
}

function demolish(strengths) {
    // Sentinels at both ends, so every domino has a prev and a next, and
    // head.next is always the leftmost standing domino. Their IDs stay out of
    // the real range 1 to n, and they are never damaged or paired.
    const head = new Domino(0, 0);
    const tail = new Domino(strengths.length + 1, 0);

    const isDomino = (d) => d !== null && d !== head && d !== tail;

    // Smallest sum on top, the leftmost pair on a tie.
    const pairs = new Heap((a, b) => a.sum - b.sum || a.left.id - b.left.id);

    function pushPair(left, right) {
        if (isDomino(left) && isDomino(right)) {
            pairs.push({ sum: left.strength + right.strength, left, right });
        }
    }

    // Build the chain, pushing each domino's pair with the one before it.
    let last = head;
    for (let i = 0; i < strengths.length; i++) {
        const domino = new Domino(i + 1, strengths[i]);
        last.next = domino;
        domino.prev = last;
        pushPair(last, domino);
        last = domino;
    }
    last.next = tail;
    tail.prev = last;

    let standingCount = strengths.length;
    const rounds = [];

    while (standingCount > 0) {
        const queue = [];
        let front = 0;

        function mark(domino) {
            domino.marked = true;
            queue.push(domino);
        }

        if (standingCount === 1) {
            mark(head.next);
        } else {
            // Entries whose dominoes fell, that are no longer neighbours, or
            // whose sum is from before some damage.
            while (true) {
                const { sum, left, right } = pairs.peek();
                const valid = left.standing && right.standing && left.next === right &&
                    sum === left.strength + right.strength;
                if (valid) break;
                pairs.pop();
            }

            const { left, right } = pairs.pop();
            mark(left);
            mark(right);
        }

        const fallen = [];

        while (front < queue.length) {
            const x = queue[front];
            front++;
            fallen.push(x.id);

            // Take x out of the chain. Its neighbours become adjacent.
            const left = x.prev;
            const right = x.next;
            left.next = right;
            right.prev = left;
            x.standing = false;
            standingCount--;

            // Damage the neighbours, the left one first.
            for (const neighbour of [left, right]) {
                if (!isDomino(neighbour)) continue;
                neighbour.strength--;
                if (neighbour.strength <= 0 && !neighbour.marked) mark(neighbour);
            }

            // Fresh entries for every pair whose sum or adjacency changed.
            pushPair(left.prev, left);
            pushPair(left, right);
            pushPair(right, right.next);
        }

        rounds.push(fallen);
    }

    return rounds;
}

module.exports = { demolish };
