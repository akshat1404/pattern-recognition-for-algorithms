// As Far from Land as Possible
// https://leetcode.com/problems/as-far-from-land-as-possible/description/
//
// Problem: in an n x n grid of water (0) and land (1), find the water cell
// whose nearest land is farthest away, and return that distance. Return -1
// if there is no land or no water.
//
// Spread from every land cell at once, one step at a time. A water cell is
// reached first by its nearest land, so the step it is reached in is its
// distance. The last cell to be reached is the farthest from land.

function maxDistance(grid) {
    const n = grid.length;

    // Each entry is [row, col, distance to the nearest land].
    const queue = [];
    let head = 0;

    for (let row = 0; row < n; row++) {
        for (let col = 0; col < n; col++) {
            if (grid[row][col] === 1) queue.push([row, col, 0]);
        }
    }

    // All water or all land.
    if (queue.length === 0 || queue.length === n * n) return -1;

    const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let farthest = 0;

    while (head < queue.length) {
        const [row, col, distance] = queue[head];
        head++;
        farthest = distance;

        for (const [rowStep, colStep] of directions) {
            const nextRow = row + rowStep;
            const nextCol = col + colStep;

            // Outside the grid.
            if (nextRow < 0 || nextRow >= n || nextCol < 0 || nextCol >= n) continue;
            // Land, or water already reached.
            if (grid[nextRow][nextCol] === 1) continue;

            grid[nextRow][nextCol] = 1;
            queue.push([nextRow, nextCol, distance + 1]);
        }
    }

    return farthest;
}

module.exports = { maxDistance };
