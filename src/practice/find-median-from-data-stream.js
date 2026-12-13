// Find Median from Data Stream
// https://leetcode.com/problems/find-median-from-data-stream/description/
//
// Problem: add integers from a stream and return the median of everything
// added so far, the mean of the two middle values on an even count.
//
// Picture the values sorted and cut at the middle. The median reads only the
// largest value on the left and the smallest on the right, so the left part
// is a max-heap and the right part is a min-heap. FakeHeap stands in for a
// real heap: it sorts on every push, which is quick to write in an interview
// but too slow to pass every test.

class FakeHeap {
    constructor(compare) {
        this.heap = [];
        this.compare = compare;
    }

    push(ele) {
        this.heap.push(ele);
        this.heap.sort(this.compare);
    }

    peek() {
        return this.heap[this.heap.length - 1];
    }

    pop() {
        return this.heap.pop();
    }

    size() {
        return this.heap.length;
    }
}

var MedianFinder = function() {
    this.maxHeap = new FakeHeap((a, b) => a - b);
    this.minHeap = new FakeHeap((a, b) => b - a);
    this.size = 0;
};

/**
 * @param {number} num
 * @return {void}
 */
MedianFinder.prototype.addNum = function(num) {


    if(!this.minHeap.size() && !this.maxHeap.size()) {

        this.maxHeap.push(num);
    } else {

        const maxHeapPeek = this.maxHeap.peek();
        const minHeapPeek = this.minHeap.peek() || 0;

        if(maxHeapPeek > num) {

            this.maxHeap.push(num);

            const maxHeapLength = this.maxHeap.size();
            const minHeapLength = this.minHeap.size();

            if(maxHeapLength > minHeapLength + 1) {

                const maxTop = this.maxHeap.pop();
                this.minHeap.push(maxTop);
            }
        } else {

            this.minHeap.push(num);

            const maxHeapLength = this.maxHeap.size();
            const minHeapLength = this.minHeap.size();

            if(minHeapLength > maxHeapLength) {

                const minTop = this.minHeap.pop();
                this.maxHeap.push(minTop);
            }
        }
    }

    this.size++;
};

/**
 * @return {number}
 */
MedianFinder.prototype.findMedian = function() {

    if(this.size % 2 === 1) return this.maxHeap.peek();

    return (this.maxHeap.peek() + this.minHeap.peek())/2;
};

module.exports = { MedianFinder };
