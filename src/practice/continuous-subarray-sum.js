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
    // Remainder 0 "appears" before the array starts, so a subarray starting
    // at index 0 can match it.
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
