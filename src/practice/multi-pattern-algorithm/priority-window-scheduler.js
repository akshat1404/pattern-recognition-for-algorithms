// The Priority Window Scheduler
//
// Problem: at most K tasks are active at a time, and the rest wait in
// arrival order. processTask removes the active task with the highest
// priority, earlier arrival first on a tie. removeOldest removes the active
// task that arrived first. cancelTask removes a task wherever it is. Every
// freed slot admits the oldest waiting task.
//
// Four questions, four pieces:
//   which waiting task is admitted next      -> waiting queue, by arrival
//   which active task has top priority       -> active heap
//   which active task is oldest              -> active queue, by arrival
//   where is task id right now               -> map from id to task
// A task that leaves through one piece is only marked "done". The other
// pieces skip it when it reaches their front, which is lazy deletion. The
// heap is rebuilt when its stale entries outnumber its live ones.

const { Heap } = require('../../heap/examples/heap');

class PriorityWindowScheduler {
    constructor(k) {
        this.k = k;
        this.tasks = new Map(); // id -> { id, priority, arrival, state }
        this.time = 0;          // arrival order, one per task
        this.activeCount = 0;   // live active tasks, not entries in the heap

        // Highest priority on top, the earlier arrival on a tie.
        this.activeHeap = new Heap((a, b) => b.priority - a.priority || a.arrival - b.arrival);

        this.activeQueue = [];
        this.activeHead = 0;

        this.waitingQueue = [];
        this.waitingHead = 0;
    }

    addTask(id, priority) {
        const task = { id, priority, arrival: this.time, state: 'waiting' };
        this.time++;
        this.tasks.set(id, task);

        if (this.activeCount < this.k) this.activate(task);
        else this.waitingQueue.push(task);
    }

    processTask() {
        // Tasks that already left through removeOldest or cancelTask.
        while (this.activeHeap.size() > 0 && this.activeHeap.peek().state !== 'active') {
            this.activeHeap.pop();
        }
        if (this.activeHeap.size() === 0) return -1;

        const task = this.activeHeap.pop();
        this.finish(task);
        return task.id;
    }

    removeOldest() {
        // Tasks that already left through processTask or cancelTask.
        while (this.activeHead < this.activeQueue.length && this.activeQueue[this.activeHead].state !== 'active') {
            this.activeHead++;
        }
        if (this.activeHead === this.activeQueue.length) return -1;

        const task = this.activeQueue[this.activeHead];
        this.activeHead++;
        this.finish(task);
        this.shrinkHeap();
        return task.id;
    }

    cancelTask(id) {
        const task = this.tasks.get(id);
        if (task === undefined || task.state === 'done') return false;

        // A waiting task frees no slot. admitNext skips it later.
        if (task.state === 'waiting') {
            task.state = 'done';
            return true;
        }

        this.finish(task);
        this.shrinkHeap();
        return true;
    }

    activate(task) {
        task.state = 'active';
        this.activeHeap.push(task);
        this.activeQueue.push(task);
        this.activeCount++;
    }

    // An active task leaves: free its slot and fill it from the waiting queue.
    finish(task) {
        task.state = 'done';
        this.activeCount--;
        this.admitNext();
    }

    admitNext() {
        // Waiting tasks that were cancelled.
        while (this.waitingHead < this.waitingQueue.length && this.waitingQueue[this.waitingHead].state === 'done') {
            this.waitingHead++;
        }
        if (this.waitingHead === this.waitingQueue.length) return;

        const task = this.waitingQueue[this.waitingHead];
        this.waitingHead++;
        this.activate(task);
    }

    // Keep the heap within twice the live active tasks, so it stays O(K).
    shrinkHeap() {
        if (this.activeHeap.size() <= 2 * this.activeCount) return;

        const rebuilt = new Heap(this.activeHeap.compare);
        for (const task of this.activeHeap.items) {
            if (task.state === 'active') rebuilt.push(task);
        }
        this.activeHeap = rebuilt;
    }
}

module.exports = { PriorityWindowScheduler };
