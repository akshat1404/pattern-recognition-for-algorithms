// Delete the Middle Node of a Linked List
// https://leetcode.com/problems/delete-the-middle-node-of-a-linked-list/description/
//
// Problem: delete the node at index floor(n / 2) of a singly linked list,
// without being told n, and return the head.
//
// slow moves one node per step and fast moves two. When fast runs out,
// slow has covered half the list and sits on the middle. prev trails one
// behind slow, so it is the node whose next has to skip the middle.

function deleteMiddle(head) {
    // A single node is its own middle.
    if (head.next === null) return null;

    let prev = null;
    let slow = head;
    let fast = head;

    while (fast !== null && fast.next !== null) {
        prev = slow;
        slow = slow.next;
        fast = fast.next.next;
    }

    prev.next = slow.next;
    return head;
}

module.exports = { deleteMiddle };
