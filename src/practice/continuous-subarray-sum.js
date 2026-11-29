// Continuous Subarray Sum
// https://leetcode.com/problems/continuous-subarray-sum/description/
//
// Problem: return true if some contiguous subarray of at least two elements
// sums to a multiple of k.
//
// Two running sums differ by a multiple of k exactly when they leave the
// same remainder after dividing by k. Store the first index where each
// remainder appears. Seeing a remainder again means the elements in between
// sum to a multiple of k, and the indices say whether there are at least two.

function checkSubarraySum(nums, k) {
    // Before any element is added, the running sum is 0, so its remainder is
    // 0, at a made-up index -1. Without it, a subarray that starts at index 0,
    // like [2, 4] with k = 6, would have no earlier sum to be compared with.
    const firstIndex = new Map([[0, -1]]);
    let sum = 0;

    for (let i = 0; i < nums.length; i++) {
        sum += nums[i];
        const remainder = sum % k;

        if (firstIndex.has(remainder)) {
            // The subarray is firstIndex + 1 through i.
            if (i - firstIndex.get(remainder) >= 2) return true;
        } else {
            // Keep only the first index, which gives the longest subarray.
            firstIndex.set(remainder, i);
        }
    }

    return false;
}

module.exports = { checkSubarraySum };
