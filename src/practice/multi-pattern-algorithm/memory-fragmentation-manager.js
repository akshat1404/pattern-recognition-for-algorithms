// The Memory Fragmentation Manager
//
// Problem: M units of memory, all free at first. allocate takes the size it
// needs from the start of the largest free block, the smallest start on a
// tie. free puts a block in quarantine, which holds at most Q blocks. When
// it holds more, the oldest becomes free and merges with free neighbours.

const { Heap } = require('../../heap/examples/heap');

class Block {
    constructor(id, size, start) {
        this.id = id;
        this.size = size;
        this.start = start;
        this.state = 'free';   // "free", "allocated", "quarantined" or "merged"
        this.prev = null;
        this.next = null;
    }
}

class MemoryManager {
    constructor(M, Q) {
        this.memorySize = M;
        this.quarantineLimit = Q;

        // id -> its allocated block
        this.blocksById = new Map();

        this.quarantineQueue = [];
        this.quarantineHead = 0;

        // Largest size on top, the smallest start on a tie.
        this.freeBlocks = new Heap((a, b) => b.size - a.size || a.start - b.start);

        const firstBlock = new Block(null, M, 0);
        this.freeBlocks.push(firstBlock);
    }

    allocate(id, size) {
        // Blocks merged away since they were pushed.
        while (this.freeBlocks.size() > 0 && this.freeBlocks.peek().state !== 'free') {
            this.freeBlocks.pop();
        }

        if (this.freeBlocks.size() === 0 || this.freeBlocks.peek().size < size) return -1;

        const block = this.freeBlocks.pop();

        const allocated = new Block(id, size, block.start);
        allocated.state = 'allocated';
        this.blocksById.set(id, allocated);

        // Exact fit: allocated takes block's place, nothing is left over.
        if (block.size === size) {
            allocated.prev = block.prev;
            allocated.next = block.next;
            if (block.prev !== null) block.prev.next = allocated;
            if (block.next !== null) block.next.prev = allocated;
            return allocated.start;
        }

        const remaining = new Block(null, block.size - size, block.start + size);

        // allocated takes block's place on the left
        allocated.prev = block.prev;
        if (block.prev !== null) block.prev.next = allocated;

        // remaining takes block's place on the right
        remaining.next = block.next;
        if (block.next !== null) block.next.prev = remaining;

        // and the two point at each other
        allocated.next = remaining;
        remaining.prev = allocated;

        this.freeBlocks.push(remaining);
        return allocated.start;
    }

    free(id) {
        const block = this.blocksById.get(id);
        this.blocksById.delete(id);
        block.state = 'quarantined';
        this.quarantineQueue.push(block);

        // Blocks still in quarantine are the ones from the head onward.
        const waiting = this.quarantineQueue.length - this.quarantineHead;
        if (waiting > this.quarantineLimit) {
            const oldest = this.quarantineQueue[this.quarantineHead];
            this.quarantineHead++;
            oldest.state = 'free';

            const left = oldest.prev;
            const right = oldest.next;

            // The merged block runs from first to last.
            let first = oldest;
            let last = oldest;

            if (left !== null && left.state === 'free') {
                first = left;
                left.state = 'merged';
            }

            if (right !== null && right.state === 'free') {
                last = right;
                right.state = 'merged';
            }

            const merged = new Block(null, last.start + last.size - first.start, first.start);

            // merged takes the place of everything from first to last
            merged.prev = first.prev;
            merged.next = last.next;
            if (first.prev !== null) first.prev.next = merged;
            if (last.next !== null) last.next.prev = merged;

            this.freeBlocks.push(merged);
        }
    }
}

module.exports = { MemoryManager };
